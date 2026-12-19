import { useEffect, useState } from "react";
import WorkspaceLayout from "../../components/WorkspaceLayout";
import { addSellerApplication, DEMO_SELLER_KEY, getSellers } from "../../data/demoMarketplace";
import { recordNotification } from "../../data/demoNotifications";
import { load, save } from "../../utils/browserStorage";
import SellerProducts from "./SellerProducts";
import SellerOrders from "./SellerOrders";

const fieldClass = "mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2";

export default function SellerDashboard() {
  const [sellers, setSellers] = useState(getSellers);
  const [sellerId, setSellerId] = useState(() => load(DEMO_SELLER_KEY, "S104"));
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const seller = sellers.find(({ id }) => id === sellerId);

  useEffect(() => {
    const refresh = () => setSellers(getSellers());
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function selectSeller(id) {
    setSellerId(id);
    save(DEMO_SELLER_KEY, id);
  }

  function apply(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("shop")).trim();
    const owner = String(fields.get("owner")).trim();
    const location = String(fields.get("location")).trim();
    if (!name || !owner || !location) {
      setError("Enter your demo shop name, owner, and location.");
      setMessage("");
      return;
    }
    const application = addSellerApplication({ name, owner, location });
    if (!application) {
      setError("This browser couldn’t save the application.");
      setMessage("");
      return;
    }
    recordNotification("Admin", "Email", `New seller application from ${name}`);
    selectSeller(application.id);
    setSellers(getSellers());
    setError("");
    setMessage("Application submitted for admin review.");
    event.currentTarget.reset();
  }

  return (
    <WorkspaceLayout workspace="Seller">
      <header>
        <h1 className="font-serif text-3xl font-bold">Seller dashboard</h1>
        <p className="mt-2 text-sm text-stone-600">Choose a demo shop or submit a new application using fictional information.</p>
      </header>
      <div className="mt-5 grid items-start gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <label className="block text-sm font-medium">
            Demo shop
            <select value={seller?.id || ""} onChange={(event) => selectSeller(event.target.value)} className={fieldClass}>
              {!seller && <option value="">Choose a shop</option>}
              {sellers.map(({ id, name, status }) => <option key={id} value={id}>{name} — {status}</option>)}
            </select>
          </label>
          {seller && (
            <>
              <h2 className="mt-4 font-serif text-xl font-bold">{seller.name}</h2>
              <p className="mt-1 text-sm text-stone-600">{seller.location}</p>
              <p className="mt-2 text-sm"><strong>Application:</strong> {seller.status}{seller.reason && ` — ${seller.reason}`}</p>
            </>
          )}
        </section>
        <details className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <summary className="cursor-pointer font-serif text-xl font-bold">Apply as a seller</summary>
          <form onSubmit={apply} className="mt-4 space-y-3 text-sm">
            <label className="block font-medium">Shop name<input name="shop" required maxLength={70} className={fieldClass} /></label>
            <label className="block font-medium">Owner name<input name="owner" required maxLength={70} className={fieldClass} /></label>
            <label className="block font-medium">Shop location<input name="location" required maxLength={100} className={fieldClass} /></label>
            <label className="flex items-start gap-2">
              <input type="checkbox" required className="mt-1" />
              Use sample KYC documents for this demo application.
            </label>
            <button type="submit" className="rounded-lg bg-green-900 px-4 py-2 font-semibold text-white">Submit application</button>
            {message && <p role="status" className="text-green-800">{message}</p>}
            {error && <p role="alert" className="text-rose-800">{error}</p>}
          </form>
        </details>
      </div>
      {seller?.status === "Approved" && (
        <div key={seller.id} className="mt-5 space-y-5">
          <SellerProducts sellerId={seller.id} />
          <SellerOrders sellerId={seller.id} />
        </div>
      )}
    </WorkspaceLayout>
  );
}
