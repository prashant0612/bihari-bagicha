import { useStore } from "../context/StoreContext";
import { inr } from "../utils/format";
import { PackageIcon } from "./icons";
import { getSellers } from "../data/demoMarketplace";
import { getFulfillments } from "../data/demoOrders";
import OrderReturn from "./OrderReturn";

const STEPS = ["Confirmed", "On the way", "Delivered"];
const progressByStatus = { Shipped: 1, "Out for delivery": 1, Delivered: 2 };

function OrderProgress({ status }) {
  const progress = progressByStatus[status] ?? 0;

  return (
    <div className="mt-5 flex items-center" aria-label="Order status">
      {STEPS.map((step, index) => (
        <div key={step} className={`flex items-center ${index < STEPS.length - 1 ? "flex-1" : ""}`}>
          <span className="flex flex-col items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-full ring-2 ${
              index <= progress ? "bg-green-800 ring-green-800/20" : "bg-stone-200 ring-stone-100"
            }`} />
            <span
              aria-current={index === progress ? "step" : undefined}
              className={`whitespace-nowrap text-[11px] font-medium ${index <= progress ? "text-green-900" : "text-stone-400"}`}
            >
              {step}
            </span>
          </span>
          {index < STEPS.length - 1 && (
            <span className={`mx-2 mb-5 h-px flex-1 ${index < progress ? "bg-green-800/40" : "bg-stone-200"}`} />
          )}
        </div>
      ))}
    </div>
  );
}

export default function Orders() {
  const { orders, goToShop } = useStore();
  const sellers = getSellers();

  return (
    <div className="mx-auto max-w-3xl px-3 py-8 sm:px-6">
      <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-green-800">
        <span className="h-px w-8 bg-green-800" />
        Your account
      </p>
      <h2 className="mt-2 font-serif text-3xl font-bold tracking-tight text-stone-900">My Orders</h2>
      <p className="mt-1.5 text-sm text-stone-500">Track and review all your orders in one place.</p>

      {orders.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-400">
            <PackageIcon className="h-7 w-7" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-stone-900">No orders yet</h3>
          <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-stone-500">
            Place your first order and taste the fresh flavours of Bihar, right here in Bangalore.
          </p>
          <button
            onClick={() => goToShop("All")}
            className="mt-5 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <ul className="mt-7 space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold text-stone-900">Order #{o.id}</p>
                  <p className="mt-0.5 text-xs text-stone-400">
                    Placed {o.date} · Delivery {o.eta}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-800 ring-1 ring-green-200">
                    {o.status}
                  </span>
                  <span className="font-bold text-stone-900">{inr(o.total)}</span>
                </div>
              </div>

              <p className="mt-3.5 text-sm leading-relaxed text-stone-600">
                {o.items.map((i) => `${i.name} ×${i.qty}`).join(" · ")}
              </p>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-dashed border-stone-200 pt-3.5 text-xs text-stone-500">
                <span>
                  <strong className="font-medium text-stone-600">Delivery:</strong> {o.customer.area} — {o.customer.address}
                </span>
                <span>
                  <strong className="font-medium text-stone-600">Payment:</strong> {o.customer.payment}
                </span>
                {o.savings > 0 && (
                  <span className="font-semibold text-green-800">You saved {inr(o.savings)}</span>
                )}
              </div>

              <OrderProgress status={o.status} />
              {o.items.some(({ sellerId }) => sellerId) && (
                <ul aria-label="Shop delivery status" className="mt-4 space-y-1 text-sm text-stone-600">
                  {getFulfillments(o).map(({ sellerId, status }) => (
                    <li key={sellerId}>{sellers.find(({ id }) => id === sellerId)?.name ?? "Bihari Bagicha"}: {status}</li>
                  ))}
                </ul>
              )}
              <OrderReturn order={o} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
