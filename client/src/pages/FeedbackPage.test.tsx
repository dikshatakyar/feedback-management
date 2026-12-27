import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FeedbackPage } from "./FeedbackPage";

const item = (id: number, message: string) => ({
  id,
  message,
  rating: 4,
  sentiment: "neutral" as const,
  createdAt: "2026-01-01",
});
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const noContent = () => new Response(null, { status: 204 });

// What the fake server currently holds, and how it answers each DELETE.
let stored: ReturnType<typeof item>[];
let onDelete: (id: number) => Promise<Response>;

beforeEach(() => {
  stored = [item(2, "Second"), item(1, "First")];
  vi.spyOn(window, "confirm").mockReturnValue(true);
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) =>
    init?.method === "DELETE" ? onDelete(Number(url.split("/").pop())) : json(200, stored)
  );
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

async function renderPage() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <FeedbackPage />
    </QueryClientProvider>
  );
  await screen.findByText("First");
}

const deleteButtons = () =>
  screen.getAllByRole("button", { name: "Delete feedback" }) as HTMLButtonElement[];

describe("FeedbackPage delete", () => {
  it("removes the item after a successful delete", async () => {
    onDelete = async (id) => {
      stored = stored.filter((f) => f.id !== id);
      return noContent();
    };
    await renderPage();

    fireEvent.click(deleteButtons()[0]!);

    await waitFor(() => expect(screen.queryByText("Second")).toBeNull());
    expect(screen.getByText("First")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("shows the server error and refreshes the list when a delete fails", async () => {
    onDelete = async (id) => {
      stored = stored.filter((f) => f.id !== id); // already deleted elsewhere
      return json(404, { error: { code: "NOT_FOUND", message: "Feedback not found" } });
    };
    await renderPage();

    fireEvent.click(deleteButtons()[0]!);

    expect((await screen.findByRole("alert")).textContent).toBe("Feedback not found");
    await waitFor(() => expect(screen.queryByText("Second")).toBeNull());
    expect(screen.getByText("First")).toBeTruthy();
  });

  it("tracks overlapping deletes separately", async () => {
    const respond = new Map<number, (res: Response) => void>();
    onDelete = (id) => new Promise((resolve) => respond.set(id, resolve));
    await renderPage();

    fireEvent.click(deleteButtons()[0]!);
    fireEvent.click(deleteButtons()[1]!);
    await waitFor(() => expect(deleteButtons().map((b) => b.disabled)).toEqual([true, true]));

    // The first one fails while the second is still running.
    await waitFor(() => expect(respond.size).toBe(2));
    respond.get(2)!(
      json(500, { error: { code: "INTERNAL_ERROR", message: "Something went wrong" } })
    );

    expect((await screen.findByRole("alert")).textContent).toBe("Something went wrong");
    await waitFor(() => expect(deleteButtons().map((b) => b.disabled)).toEqual([false, true]));
  });
});
