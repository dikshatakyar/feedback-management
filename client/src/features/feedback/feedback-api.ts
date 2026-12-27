import { apiRequest } from "../../lib/api";

export type SentimentType = "positive" | "negative" | "neutral";

export type Feedback = {
  id: number;
  message: string;
  rating: number;
  sentiment: SentimentType;
  createdAt: string;
};

export type NewFeedback = Pick<Feedback, "message" | "rating">;

export const listFeedback = () => apiRequest<Feedback[]>("/feedback");

export const deleteFeedback = (id: number) =>
  apiRequest<void>(`/feedback/${id}`, { method: "DELETE" });

export const createFeedback = (input: NewFeedback) =>
  apiRequest<Feedback>("/feedback", { method: "POST", body: JSON.stringify(input) });
