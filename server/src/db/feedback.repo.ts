import type { Db } from "./database.js";

// Sentiment values: positive, negative, or neutral
// Automatically calculated from message text using sentiment analysis
export type SentimentType = "positive" | "negative" | "neutral";

export type Feedback = {
  id: number;
  message: string;
  rating: number;
  sentiment: SentimentType;
  createdAt: string;
};

export type NewFeedback = Pick<Feedback, "message" | "rating" | "sentiment">;

const COLUMNS = "id, message, rating, sentiment, created_at AS createdAt";

export function createFeedbackRepo(db: Db) {
  return {
    insert({ message, rating, sentiment }: NewFeedback): Feedback {
      const { lastInsertRowid } = db.run(
        "INSERT INTO feedback (message, rating, sentiment) VALUES (?, ?, ?)",
        [message, rating, sentiment]
      );
      return db.get(`SELECT ${COLUMNS} FROM feedback WHERE id = ?`, [lastInsertRowid]) as Feedback;
    },

    list(): Feedback[] {
      return db.all(`SELECT ${COLUMNS} FROM feedback ORDER BY id DESC`) as Feedback[];
    },

    /** Returns false when no row has that id. */
    remove(id: number): boolean {
      return db.run("DELETE FROM feedback WHERE id = ?", [id]).changes > 0;
    },
  };
}

export type FeedbackRepo = ReturnType<typeof createFeedbackRepo>;
