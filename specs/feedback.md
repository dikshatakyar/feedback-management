# Feedback

**Status:** Implemented

Anyone using Pulse can leave a short message, see all feedback newest first, and delete feedback. Each feedback submission is automatically analyzed for sentiment (positive, negative, or neutral).

## Acceptance criteria

**Submit**

- **FB-1** A valid submission (message of 1–1000 chars after trimming) is stored and returned as 201 `{ id, message, sentiment, createdAt }`.
- **FB-2** An empty or whitespace-only message, or a message over 1000 chars returns 400 `VALIDATION_ERROR`, and nothing is stored.
- **FB-3** While submitting, the button is disabled and reads "Sending…".
- **FB-4** On success, the message field clears and the list refreshes.
- **FB-5** On failure, the server's error message shows inline (`role="alert"`) and the input is kept.
- **FB-14** The sentiment is automatically calculated from the message text and stored without user input.

**List**

- **FB-6** The page lists all feedback newest first, showing the message, the sentiment badge, and the creation time.
- **FB-7** The list shows "Loading…" while loading, "No feedback yet." when empty, and the error message (`role="alert"`) when loading fails.
- **FB-15** Each feedback item displays a sentiment badge: green for positive, red for negative, gray for neutral.

**Delete**

- **FB-8** Each item has a trash icon button with an accessible name ("Delete feedback").
- **FB-9** Clicking it asks for confirmation ("Delete this feedback? This can't be undone."). Cancelling sends no request.
- **FB-10** On confirmation, the feedback is permanently removed, the API returns 204 with no body, and the list refreshes. Deleting the last item shows "No feedback yet."
- **FB-11** An unknown id returns 404 `NOT_FOUND`. An id that isn't a positive integer returns 400 `VALIDATION_ERROR`. Neither removes anything.
- **FB-12** While a delete is in progress, that item's button is disabled.
- **FB-13** On failure, the server's error message shows (`role="alert"`) above the list and the list stays visible. After a failed delete the list also refreshes, so an item already deleted elsewhere disappears.

## API

| Method   | Path                | Body          | Success          | Errors                                       |
| -------- | ------------------- | ------------- | ---------------- | -------------------------------------------- |
| `GET`    | `/api/feedback`     | —             | 200 `Feedback[]` | 500                                          |
| `POST`   | `/api/feedback`     | `{ message }` | 201 `Feedback`   | 400 `VALIDATION_ERROR`, 500                  |
| `DELETE` | `/api/feedback/:id` | —             | 204              | 400 `VALIDATION_ERROR`, 404 `NOT_FOUND`, 500 |

## Data

Migration 1 creates the `feedback` table: `id`, `message`, `rating` with `CHECK (rating BETWEEN 1 AND 5)`, and `created_at`.

Migration 2 adds the `sentiment` column (TEXT) with `CHECK (sentiment IN ('positive', 'negative', 'neutral'))`. The sentiment is automatically calculated by the server using the `sentiment` npm package, which analyzes text locally without any API calls.

Migration 3 removes the `rating` column now that sentiment analysis is the primary indicator. SQLite requires recreating the table: create new table with desired schema, copy data, drop old table, rename new table.

Delete needs no migration.

## Decisions

- **Rating range is enforced twice:** by Zod (a clean 400 for the client) and by a SQL `CHECK` (integrity even for writes that bypass the API).
- **Sentiment values are enforced by SQL CHECK:** ensures data integrity even if the service layer is bypassed.
- **Sentiment analysis uses the `sentiment` npm package:** a simple, local, free library that works offline. No API keys, no rate limits, no network dependencies. Perfect for educational purposes and small-scale feedback analysis.
- **Sentiment is calculated in the service layer:** the controller receives user input, the service analyzes and enriches it with sentiment, then passes it to the repository. This keeps business logic out of controllers and repositories.
- **Sentiment algorithm is score-based:** positive words add to the score, negative words subtract. Score > 0 is positive, < 0 is negative, = 0 is neutral. Simple and transparent.
- **Newest first by `id DESC`, not `created_at`:** ids are monotonic, and `datetime('now')` has only one-second resolution.
- **The service holds business rules** (for delete, turning "no row removed" into a 404), so they stay out of the controller.
- **Delete is permanent:** soft delete would need a migration, and nothing asks for restore.
- **Confirm with the browser's `window.confirm`:** it guards against accidental clicks without a custom dialog.
- **The trash icon is an inline SVG,** so there's no new dependency.
- **`FeedbackList` takes props instead of calling the hook,** so it can be tested without a query client.

## Out of scope

Editing feedback; undo or restore after delete; bulk delete; authentication (so anyone who can open the app can delete any feedback); search, filtering, and pagination; tags, categories, and triage workflow; export; dark mode; manual sentiment override; sentiment trend analysis; multi-language sentiment analysis (the library is English-focused).

## Known gaps

- No `FeedbackForm` test for FB-3, FB-4, or FB-5.
- The loading state (FB-7) isn't asserted in `FeedbackList.test.tsx`.
- The >1000-char and missing-rating cases (FB-2) aren't covered in the API test.
- No automated test for the list becoming empty after deleting the last item (FB-10); checked manually in the browser.
- If the API is down, a failed delete shows "Request failed" twice: once for the delete and once for the list refresh.
- Sentiment analysis accuracy depends on the simplicity of the algorithm; complex sarcasm or context-dependent sentiment may not be detected correctly.
