import { describe, expect, it } from "vitest";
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
    db.run("INSERT INTO feedback (message, rating, sentiment) VALUES (?, ?, ?)", [
      "Test",
      5,
      "positive",
    ]);
    db.run("INSERT INTO feedback (message, rating, sentiment) VALUES (?, ?, ?)", [
      "Test",
      3,
      "neutral",
    ]);
    db.run("INSERT INTO feedback (message, rating, sentiment) VALUES (?, ?, ?)", [
      "Test",
      1,
      "negative",
    ]);

    // Invalid sentiment should fail
    expect(() =>
      db.run("INSERT INTO feedback (message, rating, sentiment) VALUES (?, ?, ?)", [
        "Test",
        3,
        "invalid",
      ])
    ).toThrow();
  });
});
