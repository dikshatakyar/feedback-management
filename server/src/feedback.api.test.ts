import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.js";
import { openDatabase } from "./db/database.js";

let app: ReturnType<typeof createApp>;
beforeEach(() => {
  app = createApp(openDatabase(":memory:"));
});

describe("feedback API", () => {
  it("creates feedback and lists it newest first", async () => {
    await request(app).post("/api/feedback").send({ message: "First", rating: 4 }).expect(201);
    const created = await request(app)
      .post("/api/feedback")
      .send({ message: "Second", rating: 5 })
      .expect(201);
    expect(created.body).toMatchObject({ message: "Second", rating: 5 });

    const list = await request(app).get("/api/feedback").expect(200);
    expect(list.body.map((f: { message: string }) => f.message)).toEqual(["Second", "First"]);
  });

  it("rejects invalid input with the shared error shape", async () => {
    const res = await request(app)
      .post("/api/feedback")
      .send({ message: "  ", rating: 9 })
      .expect(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("deletes only the requested feedback", async () => {
    const first = await request(app).post("/api/feedback").send({ message: "First", rating: 4 });
    await request(app).post("/api/feedback").send({ message: "Second", rating: 5 });

    const res = await request(app).delete(`/api/feedback/${first.body.id}`).expect(204);
    expect(res.text).toBe("");

    const list = await request(app).get("/api/feedback").expect(200);
    expect(list.body.map((f: { message: string }) => f.message)).toEqual(["Second"]);
  });

  it("returns 404 for an unknown or already deleted id", async () => {
    const created = await request(app).post("/api/feedback").send({ message: "Once", rating: 3 });
    await request(app).delete(`/api/feedback/${created.body.id}`).expect(204);

    for (const id of [created.body.id, 999]) {
      const res = await request(app).delete(`/api/feedback/${id}`).expect(404);
      expect(res.body.error).toEqual({ code: "NOT_FOUND", message: "Feedback not found" });
    }
  });

  it.each(["abc", "0", "-1", "1.5", "1e0", "0x1", "99999999999999999999"])(
    'rejects the id "%s" without deleting anything',
    async (id) => {
      await request(app).post("/api/feedback").send({ message: "Keep me", rating: 3 });

      const res = await request(app).delete(`/api/feedback/${id}`).expect(400);
      expect(res.body.error.code).toBe("VALIDATION_ERROR");

      const list = await request(app).get("/api/feedback").expect(200);
      expect(list.body).toHaveLength(1);
    }
  );

  describe("sentiment analysis", () => {
    it("assigns positive sentiment to positive feedback", async () => {
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: "Great job! I love this app!", rating: 5 })
        .expect(201);
      expect(res.body.sentiment).toBe("positive");
    });

    it("assigns negative sentiment to negative feedback", async () => {
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: "Terrible experience. I hate this.", rating: 1 })
        .expect(201);
      expect(res.body.sentiment).toBe("negative");
    });

    it("assigns neutral sentiment to neutral feedback", async () => {
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: "The app exists and works.", rating: 3 })
        .expect(201);
      expect(res.body.sentiment).toBe("neutral");
    });

    it("handles empty-like messages (single word)", async () => {
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: "okay", rating: 3 })
        .expect(201);
      expect(["positive", "negative", "neutral"]).toContain(res.body.sentiment);
    });

    it("handles very long messages", async () => {
      const longMessage = "great ".repeat(100) + "product";
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: longMessage, rating: 5 })
        .expect(201);
      expect(res.body.sentiment).toBe("positive");
    });

    it("handles special characters and emojis", async () => {
      const res = await request(app)
        .post("/api/feedback")
        .send({ message: "Amazing!!! 🎉🎉🎉 ❤️", rating: 5 })
        .expect(201);
      expect(res.body.sentiment).toBe("positive");
    });

    it("includes sentiment in list results", async () => {
      await request(app).post("/api/feedback").send({ message: "Great!", rating: 5 }).expect(201);
      await request(app).post("/api/feedback").send({ message: "Bad!", rating: 1 }).expect(201);

      const list = await request(app).get("/api/feedback").expect(200);
      expect(list.body).toHaveLength(2);
      expect(
        list.body.every((f: { sentiment: string }) =>
          ["positive", "negative", "neutral"].includes(f.sentiment)
        )
      ).toBe(true);
    });
  });
});
