import { TrashIcon } from "../../icons/TrashIcon";
import type { Feedback, SentimentType } from "./feedback-api";

type Props = {
  items: Feedback[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onDelete: (id: number) => void;
  deletingIds: number[];
  deleteError: Error | null;
};

/**
 * Returns the CSS class and label for a sentiment badge.
 * - Positive: green background
 * - Negative: red background
 * - Neutral: gray background
 */
function getSentimentStyle(sentiment: SentimentType) {
  switch (sentiment) {
    case "positive":
      return { className: "sentiment-positive", label: "Positive" };
    case "negative":
      return { className: "sentiment-negative", label: "Negative" };
    case "neutral":
      return { className: "sentiment-neutral", label: "Neutral" };
  }
}

export function FeedbackList({
  items,
  isLoading,
  error,
  onDelete,
  deletingIds,
  deleteError,
}: Props) {
  if (isLoading) return <p>Loading…</p>;
  // A failed refresh keeps the list we already have; only a failed first load replaces it.
  if (error && !items)
    return (
      <p role="alert" className="error">
        {error.message}
      </p>
    );

  function confirmDelete(id: number) {
    if (window.confirm("Delete this feedback? This can't be undone.")) onDelete(id);
  }

  return (
    <>
      {deleteError && (
        <p role="alert" className="error">
          {deleteError.message}
        </p>
      )}
      {error && (
        <p role="alert" className="error">
          {error.message}
        </p>
      )}
      {!items?.length ? (
        <p>No feedback yet.</p>
      ) : (
        <ul>
          {items.map((f) => {
            const sentiment = getSentimentStyle(f.sentiment);
            return (
              <li key={f.id} className="feedback-item">
                <div>
                  <p>{f.message}</p>
                  <span className="meta">
                    Rating: {f.rating}/5 ·{" "}
                    <span className={sentiment.className}>{sentiment.label}</span> · {f.createdAt}
                  </span>
                </div>
                <button
                  type="button"
                  className="icon-button"
                  aria-label="Delete feedback"
                  title="Delete feedback"
                  disabled={deletingIds.includes(f.id)}
                  onClick={() => confirmDelete(f.id)}
                >
                  <TrashIcon />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
