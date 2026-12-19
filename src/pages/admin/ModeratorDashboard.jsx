import WorkspaceLayout from "../../components/WorkspaceLayout";
import { getProducts, getSellers } from "../../data/demoMarketplace";

export default function ModeratorDashboard() {
  const sellers = getSellers().filter(({ status }) => status === "Pending").length;
  const products = getProducts().filter(({ status }) => status === "Pending").length;

  return (
    <WorkspaceLayout workspace="Moderator">
      <h1 className="font-serif text-3xl font-bold">Moderator dashboard</h1>
      <p className="mt-2 text-sm text-stone-600">Demo workspace for seller and product approvals.</p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <a href="/moderator/sellers" className="rounded-xl border border-stone-200 bg-white p-5 text-green-900 shadow-sm hover:border-green-800">
          <span className="block text-2xl font-bold">{sellers}</span> Seller applications awaiting review
        </a>
        <a href="/moderator/products" className="rounded-xl border border-stone-200 bg-white p-5 text-green-900 shadow-sm hover:border-green-800">
          <span className="block text-2xl font-bold">{products}</span> Product submissions awaiting review
        </a>
      </div>
    </WorkspaceLayout>
  );
}
