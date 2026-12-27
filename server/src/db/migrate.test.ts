import { describe, expect, it } from "vitest";
import sqlite from "node-sqlite3-wasm";
import { openDatabase } from "./database.js";
import { migrate } from "./migrate.js";
import { migrations } from "./migrations.js";

describe("migrate", () => {
  it("creates the schema and records the version", () => {
    const db = openDatabase(":memory:");
    const row = db.get("PRAGMA user_version") as { user_version: number };
    expect(row.user_version).toBe(migrations.length);
    expect(db.all("SELECT name FROM sqlite_master WHERE name = ?", ["feedback"])).toHaveLength(1);
  });

  it("is safe to run again", () => {
    const db = openDatabase(":memory:");
    expect(() => migrate(db)).not.toThrow();
  });

  it("adds sentiment column in migration 2", () => {
    const db = openDatabase(":memory:");
    const columns = db.all("PRAGMA table_info(feedback)") as Array<{ name: string; type: string }>;
    const sentimentColumn = columns.find((col) => col.name === "sentiment");
    expect(sentimentColumn).toBeDefined();
    expect(sentimentColumn?.type).toBe("TEXT");
  });

  it("enforces sentiment CHECK constraint", () => {
    const db = openDatabase(":memory:");
    // Valid sentiments should work
    db.run("INSERT INTO feedback (message, sentiment) VALUES (?, ?)", ["Test", "positive"]);
    db.run("INSERT INTO feedback (message, sentiment) VALUES (?, ?)", ["Test", "neutral"]);
    db.run("INSERT INTO feedback (message, sentiment) VALUES (?, ?)", ["Test", "negative"]);

    // Invalid sentiment should fail
    expect(() =>
      db.run("INSERT INTO feedback (message, sentiment) VALUES (?, ?)", ["Test", "invalid"])
    ).toThrow();
  });

  it("removes rating column in migration 3", () => {
    const db = openDatabase(":memory:");
    const columns = db.all("PRAGMA table_info(feedback)") as Array<{ name: string }>;
    const ratingColumn = columns.find((col) => col.name === "rating");
    expect(ratingColumn).toBeUndefined();
  });

  it("backfills sentiment for pre-existing feedback based on rating", () => {
    // Simulate migration scenario: start with migration 1 only
    const db = new sqlite.Database(":memory:") as ReturnType<typeof openDatabase>;

    // Run only migration 1
    db.exec(migrations[0]);
    db.exec("PRAGMA user_version = 1");

    // Insert feedback without sentiment column (pre-migration 2)
    db.run("INSERT INTO feedback (message, rating) VALUES (?, ?)", ["Great job!", 5]);
    db.run("INSERT INTO feedback (message, rating) VALUES (?, ?)", ["Okay experience", 3]);
    db.run("INSERT INTO feedback (message, rating) VALUES (?, ?)", ["Terrible service", 1]);
    db.run("INSERT INTO feedback (message, rating) VALUES (?, ?)", ["Love it!", 4]);
    db.run("INSERT INTO feedback (message, rating) VALUES (?, ?)", ["Bad", 2]);

    // Run migration 2
    db.exec(migrations[1]);
    db.exec("PRAGMA user_version = 2");

    // Verify backfill logic: rating >= 4 → positive, rating <= 2 → negative, else → neutral
    const feedback = db.all("SELECT rating, sentiment FROM feedback ORDER BY id") as Array<{
      rating: number;
      sentiment: string;
    }>;

    expect(feedback[0]).toEqual({ rating: 5, sentiment: "positive" }); // rating 5 → positive
    expect(feedback[1]).toEqual({ rating: 3, sentiment: "neutral" }); // rating 3 → neutral
    expect(feedback[2]).toEqual({ rating: 1, sentiment: "negative" }); // rating 1 → negative
    expect(feedback[3]).toEqual({ rating: 4, sentiment: "positive" }); // rating 4 → positive
    expect(feedback[4]).toEqual({ rating: 2, sentiment: "negative" }); // rating 2 → negative

    // Run migration 3 to remove rating column
    db.exec(migrations[2]);
    db.exec("PRAGMA user_version = 3");

    // Verify rating column is gone
    const columnsAfter = db.all("PRAGMA table_info(feedback)") as Array<{ name: string }>;
    expect(columnsAfter.find((col) => col.name === "rating")).toBeUndefined();

    // Verify sentiment data is preserved
    const feedbackAfter = db.all("SELECT sentiment FROM feedback ORDER BY id") as Array<{
      sentiment: string;
    }>;
    expect(feedbackAfter.map((f) => f.sentiment)).toEqual([
      "positive",
      "neutral",
      "negative",
      "positive",
      "negative",
    ]);
  });
});
