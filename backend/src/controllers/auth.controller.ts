import { Request, Response } from 'express';
import { LinkedInService } from '../services/linkedin.service';

/**
 * GET /api/auth/linkedin/callback
 * Handles the LinkedIn OAuth2 redirect callback.
 * Exchanges the authorization code for tokens, then redirects to the frontend.
 */
export const linkedinCallback = async (req: Request, res: Response): Promise<void> => {
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

  try {
    const code = req.query.code as string | undefined;

    if (!code) {
      console.error('[Auth] LinkedIn callback received without authorization code.');
      res.redirect(`${frontendUrl}?auth=error&reason=missing_code`);
      return;
    }

    const errorParam = req.query.error as string | undefined;
    if (errorParam) {
      const errorDescription = req.query.error_description as string || 'Unknown error';
      console.error(`[Auth] LinkedIn OAuth error: ${errorParam} — ${errorDescription}`);
      res.redirect(`${frontendUrl}?auth=error&reason=${encodeURIComponent(errorParam)}`);
      return;
    }

    await LinkedInService.handleOAuthCallback(code);
    console.log('[Auth] LinkedIn OAuth completed successfully. Redirecting to frontend.');
    res.redirect(`${frontendUrl}?auth=success`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Auth] LinkedIn OAuth callback failed: ${message}`);
    res.redirect(`${frontendUrl}?auth=error&reason=${encodeURIComponent(message)}`);
  }
};
