import { useState, type FormEvent } from "react";
import { useSubmitFeedback } from "./useFeedback";

export function FeedbackForm() {
  const [message, setMessage] = useState("");
  const submit = useSubmitFeedback();

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submit.mutate({ message }, { onSuccess: () => setMessage("") });
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Message
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} required />
      </label>
      {submit.error && (
        <p role="alert" className="error">
          {submit.error.message}
        </p>
      )}
      <button type="submit" disabled={submit.isPending}>
        {submit.isPending ? "Sending…" : "Submit feedback"}
      </button>
    </form>
  );
}
