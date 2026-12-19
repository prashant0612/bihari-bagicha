import WorkspaceLayout from "../../components/WorkspaceLayout";
import SettlementBreakdown from "../../components/SettlementBreakdown";
import { getSettlementEntries } from "../../data/demoAfterSales";
import { DEMO_SELLER_KEY, getSellers } from "../../data/demoMarketplace";
import { load } from "../../utils/browserStorage";

export default function SellerEarnings() {
  const seller = getSellers().find(({ id }) => id === load(DEMO_SELLER_KEY, "S104"));
  const entries = seller?.status === "Approved" ? getSettlementEntries().filter((entry) => entry.sellerId === seller.id) : [];

  return (
    <WorkspaceLayout workspace="Seller">
      <h1 className="font-serif text-3xl font-bold">Earnings</h1>
      <p className="mt-2 text-sm text-stone-600">
        {seller?.name ? `Demo settlement history for ${seller.name}.` : "Choose a demo shop to view its earnings."}
      </p>
      <a href="/seller" className="mt-2 inline-block text-sm font-semibold text-green-900 underline">Change demo shop</a>
      {entries.length === 0 && <p className="mt-5 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600">No settlement entries for this shop.</p>}
      <ul className="mt-5 grid gap-4 lg:grid-cols-2">
        {entries.map((entry) => (
          <li key={entry.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-xl font-bold">Order #{entry.orderId}</h2>
            <p className="mt-1 text-sm text-stone-600">{entry.status}</p>
            <SettlementBreakdown entry={entry} />
          </li>
        ))}
      </ul>
    </WorkspaceLayout>
  );
}
