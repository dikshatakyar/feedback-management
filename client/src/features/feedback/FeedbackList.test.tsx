import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FeedbackList } from "./FeedbackList";

const items = [
  {
    id: 1,
    message: "Great app",
    rating: 5,
    sentiment: "positive" as const,
    createdAt: "2026-01-01",
  },
  {
    id: 2,
    message: "Needs work",
    rating: 2,
    sentiment: "negative" as const,
    createdAt: "2026-01-02",
  },
  {
    id: 3,
    message: "It's okay",
    rating: 3,
    sentiment: "neutral" as const,
    createdAt: "2026-01-03",
  },
];

function renderList(props: Partial<ComponentProps<typeof FeedbackList>> = {}) {
  const onDelete = vi.fn();
  render(
    <FeedbackList
      items={items}
      isLoading={false}
      error={null}
      onDelete={onDelete}
      deletingIds={[]}
      deleteError={null}
      {...props}
    />
  );
  return { onDelete };
}

const deleteButtons = () =>
  screen.getAllByRole("button", { name: "Delete feedback" }) as HTMLButtonElement[];

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("FeedbackList", () => {
  it("shows an empty state", () => {
    renderList({ items: [] });
    expect(screen.getByText("No feedback yet.")).toBeTruthy();
  });

  it("renders items, each with a delete button", () => {
    renderList();
    expect(screen.getByText("Great app")).toBeTruthy();
    expect(deleteButtons()).toHaveLength(3);
  });

  it("shows the error when nothing has loaded", () => {
    renderList({ items: undefined, error: new Error("Boom") });
    expect(screen.getByRole("alert").textContent).toBe("Boom");
  });

  it("keeps the list when a refresh fails", () => {
    renderList({ error: new Error("Boom") });
    expect(screen.getByRole("alert").textContent).toBe("Boom");
    expect(screen.getByText("Great app")).toBeTruthy();
  });

  it("deletes the clicked item after confirmation", () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(true);
    const { onDelete } = renderList();
    fireEvent.click(deleteButtons()[1]!);
    expect(confirm).toHaveBeenCalledWith("Delete this feedback? This can't be undone.");
    expect(onDelete).toHaveBeenCalledExactlyOnceWith(2);
  });

  it("does nothing when the confirmation is cancelled", () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const { onDelete } = renderList();
    fireEvent.click(deleteButtons()[0]!);
    expect(onDelete).not.toHaveBeenCalled();
  });

  it("disables only the buttons of items being deleted", () => {
    renderList({ deletingIds: [2] });
    expect(deleteButtons().map((b) => b.disabled)).toEqual([false, true, false]);
  });

  it("shows a delete error even when the list is empty", () => {
    renderList({ items: [], deleteError: new Error("Feedback not found") });
    expect(screen.getByRole("alert").textContent).toBe("Feedback not found");
    expect(screen.getByText("No feedback yet.")).toBeTruthy();
  });

  describe("sentiment display", () => {
    it("displays positive sentiment with correct styling", () => {
      renderList();
      const positiveBadge = screen.getByText("Positive");
      expect(positiveBadge.className).toBe("sentiment-positive");
    });

    it("displays negative sentiment with correct styling", () => {
      renderList();
      const negativeBadge = screen.getByText("Negative");
      expect(negativeBadge.className).toBe("sentiment-negative");
    });

    it("displays neutral sentiment with correct styling", () => {
      renderList();
      const neutralBadge = screen.getByText("Neutral");
      expect(neutralBadge.className).toBe("sentiment-neutral");
    });

    it("shows sentiment for all feedback items", () => {
      renderList();
      expect(screen.getByText("Positive")).toBeTruthy();
      expect(screen.getByText("Negative")).toBeTruthy();
      expect(screen.getByText("Neutral")).toBeTruthy();
    });
  });
});
