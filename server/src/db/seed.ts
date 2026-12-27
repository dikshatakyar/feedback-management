// Dev-only: fills an empty feedback table with sample rows. Run with `npm run seed`.
import { openDatabase } from "./database.js";
import { createFeedbackRepo } from "./feedback.repo.js";
import { createFeedbackService } from "../services/feedback.service.js";

const samples = [
  { message: "Love the new dashboard, much easier to scan." },
  { message: "Search is fast and finds what I need." },
  { message: "Onboarding was clear, took me five minutes." },
  { message: "Would like dark mode for late-night use." },
  { message: "Export to CSV would be really helpful." },
  { message: "The page feels slow when there are many items." },
  { message: "Lost my draft after refreshing the page." },
  { message: "Confusing error message when the form was empty." },
];

const db = openDatabase(process.env.DB_PATH ?? "pulse.db");
const repo = createFeedbackRepo(db);
const service = createFeedbackService(repo);

if (repo.list().length > 0) {
  console.log("Feedback table is not empty; skipping seed.");
} else {
  samples.forEach((s) => service.submit(s));
  console.log(`Seeded ${samples.length} feedback rows.`);
}

db.close();
