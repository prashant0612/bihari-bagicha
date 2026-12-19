import { useState } from "react";
import SettlementBreakdown from "../../components/SettlementBreakdown";
import { getSettlementEntries, recordPayout } from "../../data/demoAfterSales";
import { getSellers } from "../../data/demoMarketplace";
import AdminRecords from "./AdminRecords";

export default function AdminSettlements() {
  const [entries, setEntries] = useState(getSettlementEntries);
  const [error, setError] = useState("");
  const sellers = getSellers();

  function payout(id) {
    setError(recordPayout(id) ? "" : "This payout is unavailable or could not be saved.");
    setEntries(getSettlementEntries());
  }

  return (
    <AdminRecords
      title="Settlements"
      description="Review seller balances. Demo payouts are recorded only after delivery and the three-day return window."
      records={entries.map((entry) => ({
        ...entry,
        name: `Order #${entry.orderId}`,
        subtitle: sellers.find(({ id }) => id === entry.sellerId)?.name ?? entry.sellerId,
      }))}
      statuses={["Awaiting delivery", "Return window open", "Return under review", "Ready for payout", "Refunded", "Paid"]}
    >
      {(entry) => (
        <div key={entry.id}>
          <h2 className="font-serif text-xl font-bold">{entry.name}</h2>
          <p className="mt-1 text-sm text-stone-600">{entry.subtitle}</p>
          <SettlementBreakdown entry={entry} />
          <p className="mt-3 text-sm" role="status"><strong>Status:</strong> {entry.status}</p>
          {entry.status === "Ready for payout" && (
            <button type="button" onClick={() => payout(entry.id)} className="mt-3 rounded-lg bg-green-900 px-3 py-2 text-sm font-semibold text-white">
              Record demo payout
            </button>
          )}
          {error && <p className="mt-2 text-sm text-rose-800" role="alert">{error}</p>}
        </div>
      )}
    </AdminRecords>
  );
}
