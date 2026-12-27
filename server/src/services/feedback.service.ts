import Sentiment from "sentiment";
import type { FeedbackRepo, SentimentType } from "../db/feedback.repo.js";
import { AppError } from "../middleware/errors.js";
import type { CreateFeedbackInput } from "../schemas/feedback.schema.js";

// Initialize sentiment analyzer once at module load
// This local library runs entirely offline with no API calls
const sentimentAnalyzer = new Sentiment();

/**
 * Analyze the sentiment of a text message.
 * Returns 'positive' for scores > 0, 'negative' for scores < 0, and 'neutral' for 0.
 *
 * The sentiment library scores text based on a word list:
 * - Positive words (e.g., "great", "love", "excellent") add to the score
 * - Negative words (e.g., "bad", "hate", "terrible") subtract from the score
 * - The final score determines the overall sentiment
 *
 * This approach is simple and works well for short feedback messages.
 */
function analyzeSentiment(message: string): SentimentType {
  const result = sentimentAnalyzer.analyze(message);
  if (result.score > 0) return "positive";
  if (result.score < 0) return "negative";
  return "neutral";
}

export function createFeedbackService(repo: FeedbackRepo) {
  return {
    submit(input: CreateFeedbackInput) {
      // Automatically analyze sentiment from the message text
      const sentiment = analyzeSentiment(input.message);
      return repo.insert({ ...input, sentiment });
    },

    list() {
      return repo.list();
    },

    remove(id: number) {
      if (!repo.remove(id)) {
        throw new AppError(404, "NOT_FOUND", "Feedback not found");
      }
    },
  };
}

export type FeedbackService = ReturnType<typeof createFeedbackService>;
