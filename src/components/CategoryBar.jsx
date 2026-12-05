import { CATEGORIES, PRODUCTS } from "../data/products";
import { useStore } from "../context/StoreContext";

export default function CategoryBar({ resultCount }) {
  const {
    category, setCategory, sortBy, setSortBy,
    searchQuery, wishlistOnly, setWishlistOnly, setSearchQuery,
  } = useStore();

  const hasFilter = searchQuery || wishlistOnly || category !== "All";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const count = cat === "All" ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === cat).length;
          const active = category === cat && !wishlistOnly;
          return (
            <button
              key={cat}
              onClick={() => {
                setCategory(cat);
                setWishlistOnly(false);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-[13px] font-medium transition ${
                active
                  ? "border-green-900 bg-green-900 text-white"
                  : "border-stone-300 bg-white text-stone-700 hover:border-stone-400"
              }`}
            >
              {cat}
              <span className={`ml-1.5 text-[11px] ${active ? "text-green-200" : "text-stone-400"}`}>{count}</span>
            </button>
          );
        })}

        <div className="ml-auto flex shrink-0 items-center gap-2 pl-2">
          <label htmlFor="sort" className="hidden text-xs font-medium text-stone-500 sm:block">
            Sort by
          </label>
          <select
            id="sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-[13px] font-medium text-stone-700 outline-none focus:border-green-800 sm:text-sm"
          >
            <option value="popular">Most Popular</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Discount</option>
          </select>
        </div>
      </div>

      {(hasFilter || typeof resultCount === "number") && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-stone-500">
          {wishlistOnly && (
            <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-rose-700 ring-1 ring-rose-200">
              Wishlist only
            </span>
          )}
          {searchQuery && (
            <span>
              Results for <strong className="text-stone-800">“{searchQuery}”</strong>
            </span>
          )}
          {typeof resultCount === "number" && (
            <span>
              <strong className="text-stone-800">{resultCount}</strong> {resultCount === 1 ? "item" : "items"} found
            </span>
          )}
          {hasFilter && (
            <button
              onClick={() => {
                setSearchQuery("");
                setCategory("All");
                setWishlistOnly(false);
              }}
              className="font-semibold text-green-800 underline-offset-2 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
