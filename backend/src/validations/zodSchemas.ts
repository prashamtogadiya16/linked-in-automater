import { z } from 'zod';

export const runPipelineSchema = z.object({
  topic: z
    .string({ required_error: 'Topic is required.' })
    .min(3, { message: 'Topic must be at least 3 characters long.' })
    .max(500, { message: 'Topic must not exceed 500 characters.' }),
});

export const cronTriggerSchema = z.object({
  topic: z
    .string({ required_error: 'Topic is required.' })
    .min(3, { message: 'Topic must be at least 3 characters long.' })
    .max(500, { message: 'Topic must not exceed 500 characters.' }),
  secret: z
    .string({ required_error: 'Secret is required.' }),
});

export type RunPipelineInput = z.infer<typeof runPipelineSchema>;
export type CronTriggerInput = z.infer<typeof cronTriggerSchema>;
