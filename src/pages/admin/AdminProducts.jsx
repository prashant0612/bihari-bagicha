import { useState } from "react";
import { getProducts, getSellers, PRODUCT_REVIEWS_KEY, saveDecision } from "../../data/demoMarketplace";
import { recordNotification } from "../../data/demoNotifications";
import ProductImage from "../../components/ProductImage";
import { inr } from "../../utils/format";
import AdminRecords from "./AdminRecords";
import ReviewActions from "./ReviewActions";

const approveAction = { label: "Approve product", next: "Live" };
const rejectAction = { label: "Reject product", next: "Rejected", needsReason: true };

export default function AdminProducts({ moderator = false }) {
  const [products, setProducts] = useState(getProducts);
  const [error, setError] = useState("");
  const sellers = getSellers();

  function review(product, status, reason) {
    const current = getProducts().find(({ id }) => id === product.id);
    const owner = getSellers().find(({ id }) => id === product.sellerId);
    if (current?.status !== product.status || (status === "Live" && product.sellerId && owner?.status !== "Approved")) {
      setProducts(getProducts());
      setError("This listing or its seller changed. Review the current status before updating it.");
      return false;
    }
    if (!saveDecision(PRODUCT_REVIEWS_KEY, product.id, status, reason)) {
      setError("Couldn't save this decision in this browser.");
      return false;
    }
    setError("");
    setProducts(getProducts());
    if (product.sellerId) recordNotification("Seller", "WhatsApp", `${product.name}: listing is ${status.toLowerCase()}`);
    return true;
  }

  return (
    <AdminRecords
      title="Products"
      workspace={moderator ? "Moderator" : "Admin"}
      description="Review submissions and control which listings appear in the demo storefront."
      records={products.map((product) => ({ ...product, subtitle: `${product.category} · ${inr(product.price)}` }))}
      statuses={["Pending", "Live", "Rejected", "Hidden"]}
    >
      {(product) => {
        const { id, name, desc, origin, unit, status, reason } = product;
        const seller = sellers.find(({ id }) => id === product.sellerId);
        const canPublish = !seller || seller.status === "Approved";
        const actions = [];
        if (status === "Pending") {
          if (canPublish) actions.push(approveAction);
          actions.push(rejectAction);
        }
        if (!moderator && status === "Live") actions.push({ label: "Hide listing", next: "Hidden" });
        if (!moderator && status === "Hidden" && canPublish) actions.push({ label: "Restore listing", next: "Live" });

        return (
          <div key={id}>
            <div className="flex gap-4">
              <ProductImage product={product} className="h-20 w-20 shrink-0 rounded-xl object-cover" />
              <div>
                <h2 className="font-serif text-xl font-bold">{name}</h2>
                <p className="mt-1 text-sm text-stone-600">{product.subtitle} / {unit}</p>
                <p className="mt-1 text-sm text-stone-600">{seller?.name || "Existing catalogue"} · {origin}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-stone-700">{desc}</p>
            {!canPublish && <p className="mt-2 text-sm text-amber-900">The seller must be approved before this listing can go live.</p>}
            <ReviewActions
              status={status}
              reason={reason}
              actions={actions}
              onDecision={(next, note) => review(product, next, note)}
            />
            {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
          </div>
        );
      }}
    </AdminRecords>
  );
}
