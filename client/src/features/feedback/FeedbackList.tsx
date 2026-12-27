import { TrashIcon } from "../../icons/TrashIcon";
import type { Feedback } from "./feedback-api";

type Props = {
  items: Feedback[] | undefined;
  isLoading: boolean;
  error: Error | null;
  onDelete: (id: number) => void;
  deletingIds: number[];
  deleteError: Error | null;
};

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
          {items.map((f) => (
            <li key={f.id} className="feedback-item">
              <div>
                <p>{f.message}</p>
                <span className="meta">
                  Rating: {f.rating}/5 · {f.createdAt}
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
          ))}
        </ul>
      )}
    </>
  );
}
