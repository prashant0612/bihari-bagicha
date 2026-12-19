import { useState } from "react";
import { getSellers, saveDecision, SELLER_REVIEWS_KEY } from "../../data/demoMarketplace";
import { recordNotification } from "../../data/demoNotifications";
import AdminRecords from "./AdminRecords";
import ReviewActions from "./ReviewActions";

const reviewActions = [
  { label: "Approve seller", next: "Approved" },
  { label: "Reject seller", next: "Rejected", needsReason: true },
];
const blockAction = { label: "Block seller", next: "Blocked", needsReason: true };

export default function AdminSellers({ moderator = false }) {
  const [sellers, setSellers] = useState(getSellers);
  const [error, setError] = useState("");

  function review(seller, status, reason) {
    const current = getSellers().find(({ id }) => id === seller.id);
    if (current?.status !== seller.status) {
      setSellers(getSellers());
      setError("This application changed. Review its current status before updating it.");
      return false;
    }
    if (!saveDecision(SELLER_REVIEWS_KEY, seller.id, status, reason)) {
      setError("Couldn't save this decision in this browser.");
      return false;
    }
    setError("");
    setSellers(getSellers());
    recordNotification("Seller", "WhatsApp", `${seller.name}: application ${status.toLowerCase()}`);
    return true;
  }

  return (
    <AdminRecords
      title="Sellers"
      workspace={moderator ? "Moderator" : "Admin"}
      description="Review seller applications and manage demo seller access."
      records={sellers.map((seller) => ({ ...seller, subtitle: `${seller.owner} · ${seller.location}` }))}
      statuses={["Pending", "Approved", "Rejected", "Blocked"]}
    >
      {(seller) => {
        const actions = seller.status === "Pending" ? [...reviewActions] : [];
        if (!moderator && seller.status !== "Blocked") actions.push(blockAction);
        return (
          <div key={seller.id}>
            <h2 className="font-serif text-xl font-bold">{seller.name}</h2>
            <p className="mt-1 text-sm text-stone-600">{seller.subtitle} · {seller.id}</p>
            {!moderator && <div className="mt-4 rounded-lg bg-stone-50 p-3 text-sm">
              <h3 className="font-semibold">KYC documents (demo)</h3>
              <p className="mt-1 text-stone-600">Fictional samples used to demonstrate the review screen.</p>
              {["Identity proof", "Business address proof", "Bank account proof"].map((type, index) => (
                <details key={type} className="mt-2">
                  <summary className="cursor-pointer font-medium">{type}</summary>
                  <p className="mt-1 pl-4 text-stone-600">Sample reference {seller.id}-DOC{index + 1} · {seller.owner}</p>
                </details>
              ))}
            </div>}
            <ReviewActions
              status={seller.status}
              reason={seller.reason}
              actions={actions}
              onDecision={(status, reason) => review(seller, status, reason)}
            />
            {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
          </div>
        );
      }}
    </AdminRecords>
  );
}
