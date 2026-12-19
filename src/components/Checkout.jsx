import { useMemo, useState } from "react";
import { useStore } from "../context/StoreContext";
import { BANGALORE_AREAS } from "../data/products";
import { inr } from "../utils/format";
import ProductImage from "./ProductImage";
import { ArrowRightIcon, CardIcon, CashIcon, CheckIcon, ClockIcon, PackageIcon, PhoneDeviceIcon } from "./icons";

const SLOTS = [
  { label: "Today, 5–8 PM", dateLabel: "Today evening" },
  { label: "Tomorrow, 8–11 AM", dateLabel: "Tomorrow morning" },
  { label: "Tomorrow, 5–8 PM", dateLabel: "Tomorrow evening" },
];

const PAYMENTS = [
  { id: "cod", label: "Cash on Delivery", icon: CashIcon, note: "Pay cash or UPI at your door" },
  { id: "upi", label: "UPI", icon: PhoneDeviceIcon, note: "GPay, PhonePe, Paytm (dummy)" },
  { id: "card", label: "Card on Delivery", icon: CardIcon, note: "Credit / debit card (dummy)" },
];

const inputCls =
  "w-full rounded-lg border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-800 outline-none placeholder:text-stone-400 focus:border-green-800 focus:ring-2 focus:ring-green-800/10";

function Field({ label, error, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-[13px] font-medium text-stone-700">{label}</label>
      {children}
      {error && <p className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}

function Section({ step, title, children }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
      <h3 className="flex items-center gap-3 text-base font-bold text-stone-900">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-900 text-xs font-bold text-white">
          {step}
        </span>
        {title}
      </h3>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default function Checkout() {
  const {
    cartItems, subtotal, deliveryFee, savings, grandTotal,
    placeOrder, goToShop,
  } = useStore();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    area: "Koramangala",
    address: "",
    landmark: "",
    pincode: "560095",
  });
  const [slotIdx, setSlotIdx] = useState(1);
  const [payment, setPayment] = useState("cod");
  const [errors, setErrors] = useState({});

  const empty = cartItems.length === 0;

  const paymentLabel = useMemo(
    () => PAYMENTS.find((p) => p.id === payment)?.label || "Cash on Delivery",
    [payment]
  );

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Please enter your full name";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\s/g, "")))
      errs.phone = "Please enter a valid 10-digit mobile number";
    if (form.address.trim().length < 10) errs.address = "Please enter your complete address (with flat/house number)";
    if (!/^\d{6}$/.test(form.pincode)) errs.pincode = "Please enter a valid 6-digit PIN code";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const orderError = placeOrder({
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      slot: SLOTS[slotIdx].label,
      dateLabel: SLOTS[slotIdx].dateLabel,
      payment: paymentLabel,
    });
    if (orderError) setErrors({ order: orderError });
  };

  if (empty) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-stone-400">
          <PackageIcon className="h-9 w-9" />
        </span>
        <h2 className="mt-5 text-2xl font-bold text-stone-900">Your cart is empty</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          Add some fresh vegetables and fruits to your cart first, then place your order.
        </p>
        <button
          onClick={() => goToShop("All")}
          className="mt-6 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
        >
          Start Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-3 py-8 sm:px-6">
      <button onClick={() => goToShop("All")} className="text-sm font-medium text-green-800 hover:underline">
        &larr; Continue shopping
      </button>
      <h2 className="mt-3 font-serif text-3xl font-bold tracking-tight text-stone-900">Checkout</h2>
      <p className="mt-1.5 text-sm text-stone-500">Takes less than a minute — your order reaches your door by tomorrow.</p>
      {errors.order && <p role="alert" className="mt-3 text-sm text-rose-800">{errors.order}</p>}

      <form onSubmit={handleSubmit} className="mt-7 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-5">
          <Section step="1" title="Contact details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name *" error={errors.name}>
                <input className={inputCls} value={form.name} onChange={set("name")} placeholder="e.g. Ramesh Kumar" autoComplete="name" />
              </Field>
              <Field label="Mobile number *" error={errors.phone}>
                <input
                  className={inputCls}
                  value={form.phone}
                  onChange={set("phone")}
                  placeholder="98765 43210"
                  inputMode="tel"
                  maxLength={13}
                  autoComplete="tel"
                />
              </Field>
            </div>
          </Section>

          <Section step="2" title="Delivery address — Bangalore">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Area *">
                <select className={inputCls} value={form.area} onChange={set("area")}>
                  {BANGALORE_AREAS.map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </Field>
              <Field label="PIN code *" error={errors.pincode}>
                <input className={inputCls} value={form.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Full address *" error={errors.address}>
                  <textarea
                    className={inputCls}
                    rows={3}
                    value={form.address}
                    onChange={set("address")}
                    placeholder="Flat/house number, street, building name…"
                    autoComplete="street-address"
                  />
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Landmark (optional)">
                  <input className={inputCls} value={form.landmark} onChange={set("landmark")} placeholder="e.g. Behind Forum Mall" />
                </Field>
              </div>
            </div>
          </Section>

          <Section step="3" title="Delivery time">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {SLOTS.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setSlotIdx(i)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-3 text-left text-sm font-medium transition ${
                    slotIdx === i
                      ? "border-green-800 bg-green-50 text-green-950 ring-1 ring-green-800/20"
                      : "border-stone-300 text-stone-600 hover:border-stone-400"
                  }`}
                >
                  <ClockIcon className="h-[18px] w-[18px] shrink-0 text-green-800" />
                  {s.label}
                  {slotIdx === i && <CheckIcon className="ml-auto h-4 w-4 shrink-0 text-green-800" />}
                </button>
              ))}
            </div>
          </Section>

          <Section step="4" title="Payment method">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {PAYMENTS.map((p) => {
                const Icon = p.icon;
                const selected = payment === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPayment(p.id)}
                    className={`rounded-lg border px-3.5 py-3.5 text-left transition ${
                      selected
                        ? "border-green-800 bg-green-50 ring-1 ring-green-800/20"
                        : "border-stone-300 hover:border-stone-400"
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${selected ? "text-green-800" : "text-stone-400"}`} />
                    <span className="mt-2 block text-sm font-semibold text-stone-900">{p.label}</span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-stone-400">{p.note}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-xs text-stone-400">This is a frontend demo — no real payment is charged.</p>
          </Section>
        </div>

        {/* Summary */}
        <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:sticky lg:top-40">
          <h3 className="text-base font-bold text-stone-900">
            Order summary
            <span className="ml-2 text-sm font-medium text-stone-400">({cartItems.length} {cartItems.length === 1 ? "item" : "items"})</span>
          </h3>
          <ul className="mt-4 max-h-60 space-y-3 overflow-y-auto pr-1">
            {cartItems.map((i) => (
              <li key={i.id} className="flex items-center gap-3 text-sm">
                <ProductImage product={i} className="h-11 w-11 shrink-0 rounded-md object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-stone-800">{i.name}</span>
                  <span className="text-xs text-stone-400">Qty {i.qty} · {i.unit}</span>
                </span>
                <span className="font-semibold text-stone-900">{inr(i.lineTotal)}</span>
              </li>
            ))}
          </ul>

          <dl className="mt-5 space-y-2 border-t border-dashed border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <dt>Subtotal</dt><dd className="font-medium text-stone-800">{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between text-stone-600">
              <dt>Delivery</dt>
              <dd className={`font-medium ${deliveryFee === 0 ? "font-semibold text-green-800" : "text-stone-800"}`}>
                {deliveryFee === 0 ? "FREE" : inr(deliveryFee)}
              </dd>
            </div>
            {savings > 0 && (
              <div className="flex justify-between font-medium text-green-800">
                <dt>Total savings</dt><dd>− {inr(savings)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-stone-200 pt-3 text-base font-bold text-stone-900">
              <dt>Total to pay</dt><dd>{inr(grandTotal)}</dd>
            </div>
          </dl>

          <button
            type="submit"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900"
          >
            Place Order · {inr(grandTotal)}
            <ArrowRightIcon />
          </button>
          <p className="mt-2.5 text-center text-xs text-stone-400">
            Delivery: {SLOTS[slotIdx].label} · {paymentLabel}
          </p>
        </aside>
      </form>
    </div>
  );
}
