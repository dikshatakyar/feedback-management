import { Router } from 'express';
import type { createFeedbackController } from '../controllers/feedback.controller.js';
import { validateBody, validateParams } from '../middleware/validate.js';
import { createFeedbackSchema, feedbackParamsSchema } from '../schemas/feedback.schema.js';

export function createFeedbackRouter(
  controller: ReturnType<typeof createFeedbackController>,
) {
  const router = Router();
  router.get('/', controller.list);
  router.post('/', validateBody(createFeedbackSchema), controller.create);
  router.delete('/:id', validateParams(feedbackParamsSchema), controller.remove);
  return router;
}
