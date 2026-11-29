import type { FeedbackRepo } from '../db/feedback.repo.js';
import { AppError } from '../middleware/errors.js';
import type { CreateFeedbackInput } from '../schemas/feedback.schema.js';

export function createFeedbackService(repo: FeedbackRepo) {
  return {
    submit(input: CreateFeedbackInput) {
      return repo.insert(input);
    },

    list() {
      return repo.list();
    },

    remove(id: number) {
      if (!repo.remove(id)) {
        throw new AppError(404, 'NOT_FOUND', 'Feedback not found');
      }
    },
  };
}

export type FeedbackService = ReturnType<typeof createFeedbackService>;
