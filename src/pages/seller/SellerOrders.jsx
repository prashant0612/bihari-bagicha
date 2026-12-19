import { useEffect, useState } from "react";
import { getSellers, ORDERS_KEY } from "../../data/demoMarketplace";
import { advanceOrder, getFulfillments, nextOrderStatus } from "../../data/demoOrders";
import { recordNotification } from "../../data/demoNotifications";
import { load } from "../../utils/browserStorage";
import { inr } from "../../utils/format";

export default function SellerOrders({ sellerId }) {
  const [orders, setOrders] = useState(() => load(ORDERS_KEY, []));
  const [error, setError] = useState("");
  const sellerOrders = orders.flatMap((order) => {
    const group = getFulfillments(order).find((entry) => entry.sellerId === sellerId);
    return group ? [{ order, group }] : [];
  });

  useEffect(() => {
    function refresh({ key }) {
      if (key === ORDERS_KEY || key === null) setOrders(load(ORDERS_KEY, []));
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, []);

  function advance(order, status) {
    const seller = getSellers().find(({ id }) => id === sellerId);
    const updated = seller?.status === "Approved" && advanceOrder(order.id, status, sellerId);
    setOrders(load(ORDERS_KEY, []));
    setError(updated ? "" : "Couldn’t update this order. Review its current status and try again.");
    if (updated) {
      const current = getFulfillments(updated).find((entry) => entry.sellerId === sellerId);
      recordNotification("Buyer", "WhatsApp", `Order #${order.id}: ${seller.name} marked their items ${current.status.toLowerCase()}`);
    }
  }

  return (
    <section aria-labelledby="seller-orders" className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
      <h2 id="seller-orders" className="font-serif text-xl font-bold">My seller orders</h2>
      {sellerOrders.length === 0 && <p className="mt-2 text-sm text-stone-600">Orders for this shop will appear here after checkout.</p>}
      <ul className="mt-3 space-y-3">
        {sellerOrders.map(({ order, group }) => {
          const next = nextOrderStatus(group.status);
          return (
            <li key={order.id} className="rounded-xl border border-stone-200 p-4 text-sm">
              <h3 className="font-bold">Order #{order.id}</h3>
              <p className="mt-1 text-stone-600">{order.customer.name} · {order.customer.address}, {order.customer.area}</p>
              <ul className="mt-2 space-y-1">
                {group.items.map((item) => <li key={item.id}>{item.name} × {item.qty}</li>)}
              </ul>
              <p className="mt-2"><strong>{group.status}</strong> · {inr(group.subtotal)} for this shop</p>
              {next && <button type="button" onClick={() => advance(order, group.status)} className="mt-3 rounded-lg bg-green-900 px-3 py-2 font-semibold text-white">Mark as {next.toLowerCase()}</button>}
            </li>
          );
        })}
      </ul>
      {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
    </section>
  );
}
