import { useEffect, useState } from "react";
import { canRequestReturn, getReturns, requestReturn, RETURNS_KEY } from "../data/demoAfterSales";
import { inr } from "../utils/format";

export default function OrderReturn({ order }) {
  const [returns, setReturns] = useState(getReturns);
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const entry = returns.find(({ id }) => id === order.id);

  useEffect(() => {
    function refresh({ key }) {
      if (key === RETURNS_KEY || key === null) setReturns(getReturns());
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function submit(event) {
    event.preventDefault();
    if (!requestReturn(order.id, reason)) {
      setError("This return could not be requested. Check the order status and return window.");
    }
    setReturns(getReturns());
  }

  if (entry) {
    return (
      <p role="status" className="mt-4 break-words rounded-lg bg-stone-50 p-3 text-sm">
        <strong>Return:</strong> {entry.status}
        {entry.decisionReason && ` — ${entry.decisionReason}`}
        {entry.status === "Refunded" && ` — demo refund ${inr(entry.amount)}`}
      </p>
    );
  }
  if (!canRequestReturn(order)) return null;

  return (
    <div className="mt-4 text-sm">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="font-semibold text-green-900 underline">
        {open ? "Cancel return request" : "Request a return"}
      </button>
      {open && (
        <form onSubmit={submit} className="mt-2 space-y-2">
          <label className="block font-medium">
            Return reason for this order
            <textarea required maxLength={300} rows={3} value={reason} onChange={(event) => setReason(event.target.value)} className="mt-1 block w-full rounded-lg border border-stone-300 p-2" />
          </label>
          <button type="submit" disabled={!reason.trim()} className="rounded-lg bg-green-900 px-3 py-2 font-semibold text-white disabled:opacity-50">Submit return request</button>
        </form>
      )}
      {error && open && <p role="alert" className="mt-2 text-rose-800">{error}</p>}
    </div>
  );
}
