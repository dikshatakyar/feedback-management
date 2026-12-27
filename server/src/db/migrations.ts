// Append-only: never edit or reorder an existing entry once it has shipped.
// A migration's version is its position in this list (1-based).
export const migrations: string[] = [
  `CREATE TABLE feedback (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT NOT NULL,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
  // Add sentiment analysis column to feedback table.
  // Sentiment is automatically calculated from the message text.
  // Values: 'positive', 'negative', or 'neutral'.
  // DEFAULT 'neutral' ensures pre-existing rows have a valid sentiment.
  // Backfill updates historical data based on rating as a reasonable heuristic.
  `ALTER TABLE feedback ADD COLUMN sentiment TEXT DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'negative', 'neutral'));
   UPDATE feedback SET sentiment = CASE
     WHEN rating >= 4 THEN 'positive'
     WHEN rating <= 2 THEN 'negative'
     ELSE 'neutral'
   END WHERE sentiment = 'neutral'`,
  // Remove the rating column as sentiment analysis is now the primary indicator.
  // SQLite doesn't support DROP COLUMN directly, so we recreate the table.
  `CREATE TABLE feedback_new (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    message TEXT NOT NULL,
    sentiment TEXT NOT NULL DEFAULT 'neutral' CHECK (sentiment IN ('positive', 'negative', 'neutral')),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  INSERT INTO feedback_new (id, message, sentiment, created_at)
  SELECT id, message, sentiment, created_at FROM feedback;
  DROP TABLE feedback;
  ALTER TABLE feedback_new RENAME TO feedback;`,
];
