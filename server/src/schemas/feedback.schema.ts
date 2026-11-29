import { z } from 'zod';

export const createFeedbackSchema = z.object({
  message: z.string().trim().min(1, 'Message is required').max(1000),
  rating: z.number().int().min(1).max(5),
});

// A regex rather than z.coerce, which would also accept "1e3", "0x10" and " 5".
export const feedbackParamsSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, 'Id must be a positive integer')
    .refine((id) => Number.isSafeInteger(Number(id)), 'Id is too large'),
});

export type CreateFeedbackInput = z.infer<typeof createFeedbackSchema>;
