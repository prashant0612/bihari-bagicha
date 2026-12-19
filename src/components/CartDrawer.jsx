import { useEffect, useRef, useState } from "react";
import { useStore } from "../context/StoreContext";
import { inr } from "../utils/format";
import ProductImage from "./ProductImage";
import { ArrowRightIcon, MinusIcon, PackageIcon, PlusIcon, TrashIcon, XIcon, CheckIcon } from "./icons";

const EASE = { transitionTimingFunction: "cubic-bezier(0.22, 1, 0.36, 1)" };

export default function CartDrawer() {
  const {
    cartOpen, setCartOpen, cartItems, setQty, removeFromCart,
    subtotal, deliveryFee, savings, grandTotal, setView, goToShop, quickView, freeDeliveryThreshold,
  } = useStore();

  const [rendered, setRendered] = useState(false);
  const [phase, setPhase] = useState("opening"); // opening | open | closing
  const renderedRef = useRef(false);
  renderedRef.current = rendered;

  // Slide-in / slide-out lifecycle
  useEffect(() => {
    if (cartOpen) {
      setRendered(true);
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
    if (renderedRef.current) {
      setPhase("closing");
      const t = setTimeout(() => {
        setRendered(false);
        if (!quickView) document.body.style.overflow = "";
      }, 320);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartOpen]);

  // Close on Escape
  useEffect(() => {
    if (!rendered) return;
    const onKey = (e) => {
      if (e.key === "Escape") setCartOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [rendered, setCartOpen]);

  if (!rendered) return null;

  const visible = phase === "open";
  const remaining = Math.max(0, freeDeliveryThreshold - subtotal);
  const progress = remaining === 0 ? 100 : (subtotal / freeDeliveryThreshold) * 100;
  const count = cartItems.reduce((s, i) => s + i.qty, 0);

  const goCheckout = () => {
    setCartOpen(false);
    setView("checkout");
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Shopping cart">
      {/* Backdrop */}
      <div
        className={`absolute inset-0 bg-stone-950/50 backdrop-blur-sm transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setCartOpen(false)}
      />

      {/* Panel */}
      <aside
        style={EASE}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-[320ms] will-change-transform ${
          visible ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
          <h2 className="text-base font-bold text-stone-900">
            Your Cart
            {count > 0 && (
              <span className="ml-2 text-sm font-medium text-stone-400">
                ({count} {count === 1 ? "item" : "items"})
              </span>
            )}
          </h2>
          <button
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition hover:bg-stone-200"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="border-b border-stone-100 px-5 py-3.5">
          {remaining > 0 ? (
            <p className="text-[13px] text-stone-600">
              Add <strong className="text-stone-900">{inr(remaining)}</strong> more to unlock{" "}
              <strong className="text-green-800">FREE delivery</strong>
            </p>
          ) : (
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-green-800">
              <CheckIcon className="h-4 w-4" /> You have unlocked FREE delivery
            </p>
          )}
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div
              className="h-full rounded-full bg-green-800 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-stone-400">
              <PackageIcon className="h-9 w-9" />
            </span>
            <h3 className="text-lg font-bold text-stone-900">Your cart is empty</h3>
            <p className="max-w-xs text-sm leading-relaxed text-stone-500">
              Pick something fresh from Bihar's farms — parwal, litchi, mustard greens and more.
            </p>
            <button
              onClick={() => {
                setCartOpen(false);
                goToShop("All");
              }}
              className="mt-2 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900"
            >
              Start Shopping
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-stone-100 overflow-y-auto px-5">
              {cartItems.map((item) => (
                <li key={item.id} className="flex gap-3.5 py-4">
                  <ProductImage product={item} className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold leading-tight text-stone-900">{item.name}</p>
                        <p className="mt-0.5 text-xs text-stone-400">
                          {inr(item.price)} / {item.unit}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded-md p-1 text-stone-400 transition hover:bg-stone-100 hover:text-rose-600"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-stone-300">
                        <button
                          onClick={() => setQty(item.id, item.qty - 1)}
                          className="flex h-8 w-8 items-center justify-center text-stone-700 transition active:scale-90"
                          aria-label="Decrease quantity"
                        >
                          <MinusIcon className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-semibold">{item.qty}</span>
                        <button
                          onClick={() => setQty(item.id, item.qty + 1)}
                          className="flex h-8 w-8 items-center justify-center text-stone-700 transition active:scale-90"
                          aria-label="Increase quantity"
                        >
                          <PlusIcon className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-sm font-bold text-stone-900">{inr(item.lineTotal)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-stone-200 bg-white px-5 py-4">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <dt>Subtotal</dt>
                  <dd className="font-medium text-stone-800">{inr(subtotal)}</dd>
                </div>
                <div className="flex justify-between text-stone-600">
                  <dt>Delivery</dt>
                  <dd className={`font-medium ${deliveryFee === 0 ? "font-semibold text-green-800" : "text-stone-800"}`}>
                    {deliveryFee === 0 ? "FREE" : inr(deliveryFee)}
                  </dd>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between font-medium text-green-800">
                    <dt>Total savings</dt>
                    <dd>− {inr(savings)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-dashed border-stone-200 pt-2.5 text-base font-bold text-stone-900">
                  <dt>Total</dt>
                  <dd>{inr(grandTotal)}</dd>
                </div>
              </dl>
              <button
                onClick={goCheckout}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-green-800 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900 active:scale-[0.99]"
              >
                Proceed to Checkout
                <ArrowRightIcon />
              </button>
              <button
                onClick={() => setCartOpen(false)}
                className="mt-2 w-full py-1.5 text-center text-[13px] font-medium text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
              >
                Continue shopping
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
