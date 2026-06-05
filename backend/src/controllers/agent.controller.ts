import { Request, Response } from 'express';
import { AgentService } from '../services/agent.service';
import { Post } from '../models/Post';
import { runPipelineSchema, cronTriggerSchema } from '../validations/zodSchemas';
import { ZodError } from 'zod';

/**
 * POST /api/agent/run
 * Validates the request body and kicks off the full agent pipeline.
 */
export const runAgent = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = runPipelineSchema.parse(req.body);

    const post = await AgentService.runPipeline(parsed.topic);

    res.status(200).json({
      success: true,
      message: 'Agent pipeline completed.',
      data: post,
    });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Agent Controller] runAgent failed: ${message}`);
    res.status(500).json({
      success: false,
      message: 'Agent pipeline failed.',
      error: message,
    });
  }
};

/**
 * GET /api/agent/history
 * Returns all posts sorted by creation date (newest first).
 */
export const getHistory = async (_req: Request, res: Response): Promise<void> => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 }).lean();

    res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Agent Controller] getHistory failed: ${message}`);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch post history.',
      error: message,
    });
  }
};

/**
 * POST /api/agent/cron
 * Validates the request body including a secret token for authentication.
 * Intended to be called by external cron/scheduler services.
 */
export const cronTrigger = async (req: Request, res: Response): Promise<void> => {
  try {
    const parsed = cronTriggerSchema.parse(req.body);

    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret || parsed.secret !== cronSecret) {
      res.status(401).json({
        success: false,
        message: 'Unauthorized. Invalid cron secret.',
      });
      return;
    }

    const post = await AgentService.runPipeline(parsed.topic);

    res.status(200).json({
      success: true,
      message: 'Cron-triggered pipeline completed.',
      data: post,
    });
  } catch (error: unknown) {
    if (error instanceof ZodError) {
      res.status(400).json({
        success: false,
        message: 'Validation failed.',
        errors: error.errors.map((e) => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      });
      return;
    }

    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Agent Controller] cronTrigger failed: ${message}`);
    res.status(500).json({
      success: false,
      message: 'Cron-triggered pipeline failed.',
      error: message,
    });
  }
};
