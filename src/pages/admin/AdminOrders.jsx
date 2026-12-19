import { useState } from "react";
import { getAdminOrders, SAMPLE_ORDER_STATUS_KEY } from "../../data/adminDashboard";
import { ORDERS_KEY, ORDER_STATUSES } from "../../data/demoMarketplace";
import { load, save } from "../../utils/browserStorage";
import { inr } from "../../utils/format";
import AdminRecords from "./AdminRecords";

export default function AdminOrders() {
  const [orders, setOrders] = useState(getAdminOrders);
  const [error, setError] = useState("");

  function advance(order) {
    const current = getAdminOrders().find(({ id }) => id === order.id);
    if (!current || current.status !== order.status) {
      setOrders(getAdminOrders());
      setError("This order changed. Review its current status before updating it.");
      return;
    }
    const step = ORDER_STATUSES.indexOf(current.status);
    const next = step >= 0 && ORDER_STATUSES[step + 1];
    if (!next) return;

    const saved = current.sample
      ? save(SAMPLE_ORDER_STATUS_KEY, { ...load(SAMPLE_ORDER_STATUS_KEY, {}), [order.id]: next })
      : save(ORDERS_KEY, load(ORDERS_KEY, []).map((entry) => entry.id === order.id ? { ...entry, status: next } : entry));
    setError(saved ? "" : "Couldn't save this order in this browser.");
    setOrders(getAdminOrders());
  }

  return (
    <AdminRecords
      title="Orders"
      description="View sample and storefront demo orders, and advance their delivery status."
      records={orders.map((order) => ({
        ...order,
        name: `#${order.id}`,
        subtitle: `${order.customer.name} · ${inr(order.total)}`,
      }))}
      statuses={ORDER_STATUSES}
    >
      {(order) => {
        const step = ORDER_STATUSES.indexOf(order.status);
        const next = step >= 0 && ORDER_STATUSES[step + 1];
        return (
          <div key={order.id}>
            <h2 className="font-serif text-xl font-bold">Order #{order.id}</h2>
            <p className="mt-1 text-sm text-stone-600">{order.sample ? "Sample order" : order.date}</p>
            <dl className="mt-4 space-y-2 break-words text-sm">
              <div><dt className="inline font-semibold">Customer: </dt><dd className="inline">{order.customer.name}</dd></div>
              <div><dt className="inline font-semibold">Payment: </dt><dd className="inline">{order.customer.payment}</dd></div>
              {!order.sample && (
                <div><dt className="inline font-semibold">Delivery: </dt><dd className="inline">{order.customer.address}, {order.customer.area}</dd></div>
              )}
              <div><dt className="inline font-semibold">Total: </dt><dd className="inline">{inr(order.total)}</dd></div>
            </dl>
            {order.items?.length > 0 && (
              <ul aria-label="Order items" className="mt-4 divide-y divide-stone-100 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-3 py-2">
                    <span>{item.name} × {item.qty}</span><span>{inr(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
            )}
            <p role="status" className="mt-5 border-t border-stone-200 pt-4 text-sm"><strong>Status:</strong> {order.status}</p>
            {next && (
              <button type="button" onClick={() => advance(order)} className="mt-3 rounded-lg bg-green-900 px-3 py-2 text-sm font-semibold text-white">
                Mark as {next.toLowerCase()}
              </button>
            )}
            {error && <p role="alert" className="mt-2 text-sm text-rose-800">{error}</p>}
          </div>
        );
      }}
    </AdminRecords>
  );
}
