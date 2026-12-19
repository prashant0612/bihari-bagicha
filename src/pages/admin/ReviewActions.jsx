import { useState } from "react";

export default function ReviewActions({ status, reason, actions, onDecision }) {
  const [decision, setDecision] = useState(null);
  const [note, setNote] = useState("");

  function submit(event) {
    event.preventDefault();
    const trimmed = note.trim();
    if (trimmed && onDecision(decision, trimmed)) {
      setDecision(null);
      setNote("");
    }
  }

  return (
    <div className="mt-5 border-t border-stone-200 pt-4">
      <p className="text-sm" role="status">
        <strong>Status:</strong> {status}{reason && ` — ${reason}`}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        {actions.map(({ label, next, needsReason }) => (
          <button
            key={next}
            type="button"
            onClick={() => {
              if (needsReason) {
                setNote("");
                setDecision(next);
              } else if (onDecision(next)) {
                setDecision(null);
              }
            }}
            className="rounded-lg border border-green-800 px-3 py-2 text-sm font-semibold text-green-900 hover:bg-green-50"
          >
            {label}
          </button>
        ))}
      </div>
      {decision && (
        <form onSubmit={submit} className="mt-3 space-y-2">
          <label className="block text-sm font-medium">
            {decision === "Rejected" ? "Rejection reason" : "Blocking reason"}
            <textarea
              required
              maxLength={300}
              rows={3}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
          <button type="submit" disabled={!note.trim()} className="rounded-lg bg-green-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50">
            Save decision
          </button>
          <button type="button" onClick={() => setDecision(null)} className="ml-2 px-3 py-2 text-sm">
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
