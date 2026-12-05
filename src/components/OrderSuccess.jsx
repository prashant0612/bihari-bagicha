import { useStore } from "../context/StoreContext";
import { inr } from "../utils/format";
import { CheckCircleIcon, ClockIcon, PackageIcon, PinIcon } from "./icons";

export default function OrderSuccess() {
  const { lastOrder, setView, goToShop } = useStore();

  if (!lastOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-stone-400">
          <PackageIcon className="h-9 w-9" />
        </span>
        <p className="mt-5 text-stone-600">No recent order found.</p>
        <button
          onClick={() => goToShop("All")}
          className="mt-4 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  const c = lastOrder.customer;

  const rows = [
    { label: "Order ID", value: `#${lastOrder.id}`, strong: true },
    { label: "Delivery", value: lastOrder.eta },
    { label: "Payment", value: `${c.payment} · ${inr(lastOrder.total)}` },
  ];

  return (
    <div className="mx-auto max-w-2xl px-3 py-10 sm:px-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-800 ring-1 ring-green-100">
            <CheckCircleIcon className="h-11 w-11" />
          </span>
          <h2 className="mt-5 font-serif text-3xl font-bold tracking-tight text-stone-900">
            Thank you, {c.name?.split(" ")[0] || "friend"}
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-stone-500">
            Your order is confirmed. Fresh produce from Bihar's farms is being
            packed for you right now.
          </p>
        </div>

        <dl className="mx-auto mt-7 grid max-w-md gap-2.5">
          {rows.map((r) => (
            <div key={r.label} className="flex items-center justify-between rounded-lg bg-stone-50 px-4 py-3 text-sm ring-1 ring-stone-100">
              <dt className="font-medium text-stone-500">{r.label}</dt>
              <dd className={r.strong ? "font-bold text-green-900" : "font-semibold text-stone-800"}>{r.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-dashed border-stone-200 pt-6">
          <h3 className="text-sm font-bold uppercase tracking-wide text-stone-400">Items ordered</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {lastOrder.items.map((i) => (
              <li key={i.id} className="flex justify-between text-stone-700">
                <span>
                  {i.name} <span className="text-stone-400">× {i.qty}</span>
                </span>
                <span className="font-medium text-stone-900">{inr(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-5 space-y-2 rounded-lg bg-stone-50 p-4 text-[13px] leading-relaxed text-stone-600 ring-1 ring-stone-100">
            <p className="flex items-start gap-2">
              <PinIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-800" />
              <span>
                <strong className="text-stone-800">{c.area}</strong> — {c.address}
                {c.landmark ? ` (Landmark: ${c.landmark})` : ""} · PIN {c.pincode}
              </span>
            </p>
            <p className="flex items-center gap-2">
              <ClockIcon className="h-4 w-4 shrink-0 text-green-800" />
              {lastOrder.eta} · {c.phone}
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            onClick={() => setView("orders")}
            className="rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
          >
            View My Orders
          </button>
          <button
            onClick={() => goToShop("All")}
            className="rounded-lg border border-stone-300 px-6 py-3 text-sm font-semibold text-stone-800 transition hover:border-stone-400"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}
