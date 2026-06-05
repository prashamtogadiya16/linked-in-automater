import axios from 'axios';
import { Token, IToken } from '../models/Token';

interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token: string;
  refresh_token_expires_in: number;
  scope: string;
}

interface LinkedInUserInfo {
  sub: string;
  name: string;
  email: string;
}

export class LinkedInService {
  /**
   * Handles the OAuth2 authorization code callback from LinkedIn.
   * Exchanges the authorization code for access/refresh tokens,
   * fetches the user profile to obtain the person URN,
   * and upserts the token record in the database.
   */
  static async handleOAuthCallback(code: string): Promise<IToken> {
    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;
    const redirectUri = process.env.LINKEDIN_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      throw new Error('[LinkedIn] OAuth configuration is incomplete. Check LINKEDIN_CLIENT_ID, LINKEDIN_CLIENT_SECRET, and LINKEDIN_REDIRECT_URI.');
    }

    // Exchange authorization code for access token
    const tokenResponse = await axios.post<LinkedInTokenResponse>(
      'https://www.linkedin.com/oauth/v2/accessToken',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );

    const { access_token, refresh_token } = tokenResponse.data;

    // Fetch user profile to get the person URN
    const userInfoResponse = await axios.get<LinkedInUserInfo>(
      'https://api.linkedin.com/v2/userinfo',
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    const personUrn = `urn:li:person:${userInfoResponse.data.sub}`;

    // Upsert token record
    const tokenDoc = await Token.findOneAndUpdate(
      { platform: 'linkedin' },
      {
        platform: 'linkedin',
        accessToken: access_token,
        refreshToken: refresh_token,
        linkedInPersonUrn: personUrn,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    if (!tokenDoc) {
      throw new Error('[LinkedIn] Failed to upsert token document.');
    }

    console.log(`[LinkedIn] OAuth callback processed. URN: ${personUrn}`);
    return tokenDoc;
  }

  /**
   * Refreshes the LinkedIn access token using the stored refresh token.
   * Updates the database with the new access token and returns it.
   */
  static async refreshAccessToken(): Promise<string> {
    const tokenDoc = await Token.findOne({ platform: 'linkedin' });

    if (!tokenDoc) {
      throw new Error('[LinkedIn] No stored token found. Please authenticate via OAuth first.');
    }

    const clientId = process.env.LINKEDIN_CLIENT_ID;
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      throw new Error('[LinkedIn] OAuth configuration is incomplete. Check LINKEDIN_CLIENT_ID and LINKEDIN_CLIENT_SECRET.');
    }

    try {
      const tokenResponse = await axios.post<LinkedInTokenResponse>(
        'https://www.linkedin.com/oauth/v2/accessToken',
        new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: tokenDoc.refreshToken,
          client_id: clientId,
          client_secret: clientSecret,
        }).toString(),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        }
      );

      const { access_token, refresh_token } = tokenResponse.data;

      tokenDoc.accessToken = access_token;
      if (refresh_token) {
        tokenDoc.refreshToken = refresh_token;
      }
      await tokenDoc.save();

      console.log('[LinkedIn] Access token refreshed successfully.');
      return access_token;
    } catch (error: unknown) {
      // If refresh fails, return the existing token — it may still be valid
      console.warn('[LinkedIn] Token refresh failed. Using existing access token.');
      return tokenDoc.accessToken;
    }
  }

  /**
   * Publishes a post to LinkedIn using the REST API.
   * Refreshes the access token before publishing.
   * Returns the LinkedIn post ID from the response headers.
   */
  static async publishPost(content: string): Promise<string> {
    const accessToken = await LinkedInService.refreshAccessToken();

    const tokenDoc = await Token.findOne({ platform: 'linkedin' });

    if (!tokenDoc) {
      throw new Error('[LinkedIn] No stored token found. Cannot publish.');
    }

    const response = await axios.post(
      'https://api.linkedin.com/rest/posts',
      {
        author: tokenDoc.linkedInPersonUrn,
        lifecycleState: 'PUBLISHED',
        visibility: 'PUBLIC',
        commentary: content,
        distribution: {
          feedDistribution: 'MAIN_FEED',
          targetEntities: [],
          thirdPartyDistributionChannels: [],
        },
      },
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
          'LinkedIn-Version': '202605',
          'X-Restli-Protocol-Version': '2.0.0',
        },
      }
    );

    const postId = response.headers['x-restli-id'] as string || '';
    console.log(`[LinkedIn] Post published successfully. Post ID: ${postId}`);
    return postId;
  }
}
