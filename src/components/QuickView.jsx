import { useEffect, useRef, useState } from "react";
import { useStore } from "../context/StoreContext";
import { inr, discountPct } from "../utils/format";
import ProductImage from "./ProductImage";
import { CheckIcon, HeartIcon, MinusIcon, PinIcon, PlusIcon, StarIcon, TruckIcon, XIcon } from "./icons";

const EASE = { transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" };

export default function QuickView() {
  const { quickView: product, setQuickView, addToCart, toggleWishlist, inWishlist, setCartOpen, cartOpen, freeDeliveryMessage } = useStore();
  const [qty, setLocalQty] = useState(1);
  const [renderProduct, setRenderProduct] = useState(null);
  const [phase, setPhase] = useState("opening"); // opening | open | closing
  const renderRef = useRef(null);
  renderRef.current = renderProduct;

  // Enter / exit animation lifecycle
  useEffect(() => {
    if (product) {
      setRenderProduct(product);
      setLocalQty(1);
      setPhase("opening");
      document.body.style.overflow = "hidden";
      let raf2;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setPhase("open"));
      });
      return () => {
        cancelAnimationFrame(raf1);
        if (raf2) cancelAnimationFrame(raf2);
      };
    }
    if (renderRef.current) {
      setPhase("closing");
      const t = setTimeout(() => {
        setRenderProduct(null);
        if (!cartOpen) document.body.style.overflow = "";
      }, 260);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product]);

  // Close on Escape
  useEffect(() => {
    if (!renderProduct) return;
    const onKey = (e) => {
      if (e.key === "Escape") setQuickView(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [renderProduct, setQuickView]);

  if (!renderProduct) return null;

  const p = renderProduct;
  const visible = phase === "open";
  const wished = inWishlist(p.id);
  const off = discountPct(p.price, p.mrp);

  const handleAdd = () => {
    if (!addToCart(p, qty)) return;
    setQuickView(null);
    setCartOpen(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={p.name}
    >
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-stone-950/50 backdrop-blur-sm transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setQuickView(null)}
      />

      {/* Panel */}
      <div
        style={EASE}
        className={`relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl transition-all duration-300 will-change-transform sm:rounded-2xl ${
          visible
            ? "translate-y-0 scale-100 opacity-100"
            : "translate-y-5 scale-[0.97] opacity-0 sm:translate-y-3"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="grid sm:grid-cols-2">
          <div className="relative h-60 bg-stone-100 sm:h-auto sm:min-h-[420px]">
            <ProductImage product={p} className="img-fade absolute inset-0 h-full w-full object-cover" />
            {p.badge && (
              <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-green-900 shadow-sm">
                {p.badge}
              </span>
            )}
          </div>

          <div className="relative p-5 sm:p-7">
            <button
              onClick={() => setQuickView(null)}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition hover:rotate-90 hover:bg-stone-200"
            >
              <XIcon className="h-4 w-4" />
            </button>

            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-green-800">
              {p.category}
            </p>
            <h2 className="mt-1.5 pr-10 font-serif text-[26px] font-bold leading-tight tracking-tight text-stone-900">
              {p.name}
            </h2>
            <p className="text-sm text-stone-500">{p.hindiName}</p>

            <p className="mt-2.5 flex items-center gap-1.5 text-sm text-stone-500">
              <StarIcon className="h-4 w-4 text-amber-500" />
              <span className="font-semibold text-stone-800">{p.rating}</span>
              <span>({p.reviews} reviews)</span>
              {off > 0 && (
                <span className="ml-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-bold text-green-800 ring-1 ring-green-200">
                  {off}% OFF
                </span>
              )}
            </p>

            <p className="mt-3.5 text-sm leading-relaxed text-stone-600">{p.desc}</p>

            <ul className="mt-3.5 space-y-2">
              {p.benefits.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-stone-700">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-green-800" />
                  {b}
                </li>
              ))}
            </ul>

            <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
              <div className="rounded-lg bg-stone-50 p-3 ring-1 ring-stone-100">
                <p className="flex items-center gap-1 font-semibold text-stone-800">
                  <PinIcon className="h-3.5 w-3.5 text-green-800" /> Sourced from
                </p>
                <p className="mt-1 text-stone-500">{p.origin}</p>
              </div>
              <div className="rounded-lg bg-stone-50 p-3 ring-1 ring-stone-100">
                <p className="font-semibold text-stone-800">Shelf life</p>
                <p className="mt-1 text-stone-500">{p.shelfLife}</p>
              </div>
            </div>

            <p className="mt-5 flex items-baseline gap-2">
              <span className="text-2xl font-bold text-stone-900">{inr(p.price)}</span>
              <s className="text-sm text-stone-400">{inr(p.mrp)}</s>
              <span className="text-xs text-stone-400">/ {p.unit}</span>
            </p>

            <div className="mt-4 flex items-center gap-2">
              <div className="flex items-center rounded-lg border border-stone-300">
                <button
                  onClick={() => setLocalQty(Math.max(1, qty - 1))}
                  className="flex h-11 w-10 items-center justify-center text-stone-700 transition active:scale-90"
                  aria-label="Decrease quantity"
                >
                  <MinusIcon />
                </button>
                <span className="w-8 text-center text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setLocalQty(qty + 1)}
                  className="flex h-11 w-10 items-center justify-center text-stone-700 transition active:scale-90"
                  aria-label="Increase quantity"
                >
                  <PlusIcon />
                </button>
              </div>

              <button
                onClick={handleAdd}
                className="flex-1 rounded-lg bg-green-800 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900 active:scale-[0.99]"
              >
                Add to Cart · {inr(p.price * qty)}
              </button>

              <button
                onClick={() => toggleWishlist(p)}
                aria-label="Toggle wishlist"
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition ${
                  wished
                    ? "border-rose-600 bg-rose-600 text-white"
                    : "border-stone-300 text-stone-500 hover:border-rose-300 hover:text-rose-600"
                }`}
              >
                <HeartIcon filled={wished} className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-3.5 flex items-center gap-1.5 text-xs text-stone-400">
              <TruckIcon className="h-4 w-4" />
               {freeDeliveryMessage} · Arrives in Bangalore by tomorrow
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
