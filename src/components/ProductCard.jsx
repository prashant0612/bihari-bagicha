import { useStore } from "../context/StoreContext";
import { inr, discountPct } from "../utils/format";
import ProductImage from "./ProductImage";
import { HeartIcon, MinusIcon, PinIcon, PlusIcon, StarIcon } from "./icons";

export default function ProductCard({ product, index = 0 }) {
  const { addToCart, setQty, qtyOf, toggleWishlist, inWishlist, setQuickView, setCartOpen } = useStore();
  const qty = qtyOf(product.id);
  const wished = inWishlist(product.id);
  const off = discountPct(product.price, product.mrp);

  return (
    <article
      style={{ animationDelay: `${(index % 8) * 45}ms` }}
      className="group animate-fade-up flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition hover:border-stone-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
    >
      {/* Photo */}
      <div
        className="relative aspect-[4/3] cursor-pointer overflow-hidden bg-stone-100"
        onClick={() => setQuickView(product)}
        role="button"
        aria-label={`View ${product.name}`}
      >
        <ProductImage
          product={product}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />

        {product.badge && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-white/95 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-green-900 shadow-sm">
            {product.badge}
          </span>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product);
          }}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition ${
            wished
              ? "bg-rose-600 text-white"
              : "bg-white/95 text-stone-500 hover:text-rose-600"
          }`}
        >
          <HeartIcon filled={wished} className="h-4 w-4" />
        </button>

        <span className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 bg-white/90 py-2 text-center text-xs font-semibold text-stone-800 opacity-0 backdrop-blur-sm transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          Quick View
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-stone-400">
          <PinIcon className="h-3 w-3" />
          {product.origin}
        </p>

        <button onClick={() => setQuickView(product)} className="mt-1 text-left">
          <h3 className="text-[15px] font-semibold leading-snug text-stone-900 hover:text-green-900">
            {product.name}
          </h3>
          <p className="text-xs text-stone-500">{product.hindiName}</p>
        </button>

        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-400">
          <StarIcon className="h-3.5 w-3.5 text-amber-500" />
          <span className="font-semibold text-stone-700">{product.rating}</span>
          <span>({product.reviews} reviews)</span>
        </p>

        <p className="mt-2.5 flex flex-wrap items-baseline gap-x-2">
          <span className="text-[17px] font-bold text-stone-900">{inr(product.price)}</span>
          <s className="text-[13px] text-stone-400">{inr(product.mrp)}</s>
          {off > 0 && <span className="text-xs font-semibold text-green-700">{off}% off</span>}
          <span className="w-full text-[11px] text-stone-400">{product.unit}</span>
        </p>

        <div className="mt-auto pt-3">
          {qty === 0 ? (
            <button
              onClick={() => addToCart(product)}
              disabled={product.availableStock === 0}
              className="w-full rounded-lg border border-green-800 py-2.5 text-sm font-semibold text-green-900 transition enabled:hover:bg-green-800 enabled:hover:text-white active:scale-[0.99] disabled:opacity-50"
            >
              {product.availableStock === 0 ? "Out of stock" : "Add to Cart"}
            </button>
          ) : (
            <div className="flex items-center justify-between rounded-lg border border-green-800 bg-green-50">
              <button
                onClick={() => setQty(product.id, qty - 1)}
                aria-label="Decrease quantity"
                className="flex h-10 w-10 items-center justify-center text-green-900"
              >
                <MinusIcon />
              </button>
              <button onClick={() => setCartOpen(true)} className="text-[13px] font-semibold text-green-900">
                {qty} in cart
              </button>
              <button
                onClick={() => setQty(product.id, qty + 1)}
                aria-label="Increase quantity"
                className="flex h-10 w-10 items-center justify-center text-green-900"
              >
                <PlusIcon />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
