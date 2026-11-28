# Feedback

**Status:** Implemented

Anyone using Pulse can leave a short message with a 1–5 rating and see all feedback, newest first.

## Acceptance criteria

**Submit**
- **FB-1** A valid submission (message of 1–1000 chars after trimming, integer rating 1–5) is stored and returned as 201 `{ id, message, rating, createdAt }`.
- **FB-2** An empty or whitespace-only message, a message over 1000 chars, or a missing, non-integer, or out-of-range rating returns 400 `VALIDATION_ERROR`, and nothing is stored.
- **FB-3** While submitting, the button is disabled and reads "Sending…".
- **FB-4** On success, the message field clears (the rating is kept) and the list refreshes.
- **FB-5** On failure, the server's error message shows inline (`role="alert"`) and the input is kept.

**List**
- **FB-6** The page lists all feedback newest first, showing the message, the rating as `n/5`, and the creation time.
- **FB-7** The list shows "Loading…" while loading, "No feedback yet." when empty, and the error message (`role="alert"`) when loading fails.

## API

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/feedback` | — | 200 `Feedback[]` | 500 |
| `POST` | `/api/feedback` | `{ message, rating }` | 201 `Feedback` | 400 `VALIDATION_ERROR`, 500 |

## Data

Migration 1 creates the `feedback` table: `id`, `message`, `rating` with `CHECK (rating BETWEEN 1 AND 5)`, and `created_at`.

## Decisions

- **Rating range is enforced twice:** by Zod (a clean 400 for the client) and by a SQL `CHECK` (integrity even for writes that bypass the API).
- **Newest first by `id DESC`, not `created_at`:** ids are monotonic, and `datetime('now')` has only one-second resolution.
- **The service is a pass-through for now,** so business rules have a home later without touching the controller.
- **`FeedbackList` takes props instead of calling the hook,** so it can be tested without a query client.

## Out of scope

Editing or deleting feedback; authentication; search, filtering, and pagination; tags, categories, and triage workflow; export; dark mode.

## Known gaps

- No `FeedbackForm` test for FB-3, FB-4, or FB-5.
- The loading state (FB-7) isn't asserted in `FeedbackList.test.tsx`.
- The >1000-char and missing-rating cases (FB-2) aren't covered in the API test.
