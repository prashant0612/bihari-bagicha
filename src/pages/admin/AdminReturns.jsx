import { useState } from "react";
import { getReturns, updateReturn } from "../../data/demoAfterSales";
import { inr } from "../../utils/format";
import AdminRecords from "./AdminRecords";
import ReviewActions from "./ReviewActions";

export default function AdminReturns() {
  const [returns, setReturns] = useState(getReturns);
  const [error, setError] = useState("");

  function review(id, status, note) {
    const saved = updateReturn(id, status, note);
    setError(saved ? "" : "Couldn’t update this return. Check its current status.");
    setReturns(getReturns());
    return saved;
  }

  return (
    <AdminRecords
      title="Returns"
      description="Review requests submitted from My Orders. Refunds are simulated in this demo."
      records={returns.map((entry) => ({ ...entry, name: `Order #${entry.id}`, subtitle: inr(entry.amount) }))}
      statuses={["Requested", "Approved", "Rejected", "Refunded"]}
    >
      {(entry) => {
        const actions = [];
        if (entry.status === "Requested") {
          actions.push({ label: "Approve return", next: "Approved" }, { label: "Reject return", next: "Rejected", needsReason: true });
        }
        if (entry.status === "Approved") actions.push({ label: "Record demo refund", next: "Refunded" });
        return (
          <div key={entry.id}>
            <h2 className="font-serif text-xl font-bold">{entry.name}</h2>
            <p className="mt-2 text-sm text-stone-600">Requested amount: {inr(entry.amount)}</p>
            <p className="mt-2 break-words text-sm"><strong>Buyer’s reason:</strong> {entry.reason}</p>
            <ReviewActions status={entry.status} reason={entry.decisionReason} actions={actions} onDecision={(status, note) => review(entry.id, status, note)} />
            {error && <p className="mt-2 text-sm text-rose-800" role="alert">{error}</p>}
          </div>
        );
      }}
    </AdminRecords>
  );
}
