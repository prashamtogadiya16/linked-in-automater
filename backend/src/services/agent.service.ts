import axios from 'axios';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import { Post, IPost } from '../models/Post';
import { getGroqLLM } from '../config/groq';
import { WRITER_SYSTEM_PROMPT, CRITIC_SYSTEM_PROMPT } from '../constants/systemPrompts';
import { LinkedInService } from './linkedin.service';

interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
}

interface TavilySearchResponse {
  query: string;
  results: TavilySearchResult[];
}

export class AgentService {
  /**
   * Runs the full content pipeline:
   * 1. Creates a draft post
   * 2. Researches the topic via Tavily
   * 3. Generates a draft via the Writer LLM
   * 4. Polishes the draft via the Critic LLM
   * 5. Publishes to LinkedIn
   */
  static async runPipeline(topic: string): Promise<IPost> {
    // Step 1: Create a draft post record
    const post = new Post({
      topic,
      status: 'DRAFT',
    });
    await post.save();
    console.log(`[Agent] Pipeline started for topic: "${topic}" | Post ID: ${post._id}`);

    try {
      // Step 2: Research via Tavily REST API
      const tavilyApiKey = process.env.TAVILY_API_KEY;
      if (!tavilyApiKey) {
        throw new Error('[Agent] TAVILY_API_KEY is not defined in environment variables.');
      }

      console.log('[Agent] Fetching research data from Tavily...');
      const tavilyResponse = await axios.post<TavilySearchResponse>(
        'https://api.tavily.com/search',
        {
          query: `${topic} latest technical insights 2026`,
          search_depth: 'advanced',
          max_results: 5,
        },
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${tavilyApiKey}`,
          },
          timeout: 30000,
        }
      );

      const rawResearch = tavilyResponse.data.results
        .map((result: TavilySearchResult, index: number) => {
          return `[Source ${index + 1}] ${result.title}\nURL: ${result.url}\n${result.content}`;
        })
        .join('\n\n---\n\n');

      post.rawResearch = rawResearch;
      await post.save();
      console.log(`[Agent] Research complete. ${tavilyResponse.data.results.length} sources collected.`);

      // Step 3: Writer LLM — generate the draft
      const llm = getGroqLLM();

      console.log('[Agent] Generating draft via Writer LLM...');
      const writerResponse = await llm.invoke([
        new SystemMessage(WRITER_SYSTEM_PROMPT),
        new HumanMessage(
          `Research data on "${topic}":\n\n${rawResearch}\n\nWrite a LinkedIn post based on this research.`
        ),
      ]);

      const draft = typeof writerResponse.content === 'string'
        ? writerResponse.content
        : String(writerResponse.content);

      console.log('[Agent] Draft generated. Sending to Critic LLM for review...');

      // Step 4: Critic LLM — polish and audit the draft
      const criticResponse = await llm.invoke([
        new SystemMessage(CRITIC_SYSTEM_PROMPT),
        new HumanMessage(
          `Here is the draft LinkedIn post to audit and polish:\n\n${draft}\n\nOriginal research data for fact-checking:\n\n${rawResearch}`
        ),
      ]);

      const finalContent = typeof criticResponse.content === 'string'
        ? criticResponse.content
        : String(criticResponse.content);

      post.content = finalContent;
      await post.save();
      console.log('[Agent] Final content polished by Critic LLM.');

      // Step 5: Publish to LinkedIn
      try {
        console.log('[Agent] Publishing to LinkedIn...');
        const linkedinPostId = await LinkedInService.publishPost(finalContent);
        post.status = 'PUBLISHED';
        post.linkedinPostId = linkedinPostId;
        await post.save();
        console.log(`[Agent] Post published to LinkedIn. ID: ${linkedinPostId}`);
      } catch (publishError: unknown) {
        const errorMessage = publishError instanceof Error
          ? publishError.message
          : 'Unknown error during LinkedIn publishing.';

        console.error(`[Agent] LinkedIn publish failed: ${errorMessage}`);
        post.status = 'FAILED';
        post.errorMessage = errorMessage;
        await post.save();
      }

      return post;
    } catch (error: unknown) {
      const errorMessage = error instanceof Error
        ? error.message
        : 'Unknown error during pipeline execution.';

      console.error(`[Agent] Pipeline failed: ${errorMessage}`);
      post.status = 'FAILED';
      post.errorMessage = errorMessage;
      await post.save();

      return post;
    }
  }
}
