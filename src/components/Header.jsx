import { useEffect, useState } from "react";
import { useStore } from "../context/StoreContext";
import { CATEGORIES } from "../data/products";
import {
  CartIcon, HeartIcon, LeafIcon, PackageIcon, PhoneIcon, SearchIcon, TruckIcon, XIcon,
} from "./icons";

export default function Header() {
  const {
    cartCount, wishlist, wishlistOnly, setWishlistOnly, setCartOpen, freeDeliveryMessage,
    searchQuery, setSearchQuery, setView, view, orders, goToShop, category, setCategory,
  } = useStore();

  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onSearch = (value) => {
    setSearchQuery(value);
    if (view !== "home") setView("home");
  };

  const onWishlistClick = () => {
    setView("home");
    setWishlistOnly(!wishlistOnly);
    setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 60);
  };

  const onCategory = (cat) => {
    setCategory(cat);
    setWishlistOnly(false);
    setView("home");
    setTimeout(() => document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" }), 60);
  };

  const searchBox = (id) => (
    <div className="relative flex w-full overflow-hidden rounded-lg border border-stone-300 bg-white focus-within:border-green-800 focus-within:ring-2 focus-within:ring-green-800/10">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone-400" />
      <input
        id={id}
        value={searchQuery}
        onChange={(e) => onSearch(e.target.value)}
        placeholder="Search for parwal, litchi, makhana…"
        className="w-full py-2.5 pl-10 pr-9 text-sm text-stone-800 outline-none placeholder:text-stone-400"
      />
      {searchQuery && (
        <button
          onClick={() => setSearchQuery("")}
          aria-label="Clear search"
          className="absolute right-12 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-stone-400 hover:text-stone-700"
        >
          <XIcon className="h-4 w-4" />
        </button>
      )}
      <button
        aria-label="Search"
        onClick={() => onCategory(category)}
        className="shrink-0 bg-green-800 px-4 text-white transition hover:bg-green-900"
      >
        <SearchIcon className="h-4 w-4" />
      </button>
    </div>
  );

  return (
    <>
      {/* Utility bar — scrolls away, only the main header stays sticky */}
      <div className="bg-green-950 text-green-100">
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-between px-3 text-[11px] sm:px-6">
          <p className="flex min-w-0 items-center gap-1.5 font-medium">
            <TruckIcon className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">Farm-fresh from Bihar, delivered in Bangalore within 24 hours</span>
          </p>
          <p className="hidden items-center gap-1.5 sm:flex">
            <PhoneIcon className="h-3.5 w-3.5 text-amber-400" />
            98765 43210
            <span className="mx-1 text-green-200/40">|</span>
            {freeDeliveryMessage}
          </p>
        </div>
      </div>

      <header className="sticky top-0 z-40">
      {/* Main bar */}
      <div
        className={`border-b border-stone-200 bg-white/95 backdrop-blur transition-shadow duration-300 ${
          scrolled ? "shadow-[0_6px_24px_rgba(0,0,0,0.08)]" : "shadow-none"
        }`}
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6">
          <div className="flex h-16 items-center gap-3 sm:h-[68px] sm:gap-4 lg:gap-6">
            <button onClick={() => goToShop("All")} className="flex shrink-0 items-center gap-2.5" aria-label="Bihari Bagicha — home">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-800 text-white">
                <LeafIcon className="h-5 w-5" />
              </span>
              <span className="text-left leading-tight">
                <span className="block whitespace-nowrap font-serif text-[17px] font-bold tracking-tight text-stone-900 sm:text-[19px]">
                  Bihari <span className="text-green-800">Bagicha</span>
                </span>
                <span className="hidden text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400 sm:block">
                  Bihar &rarr; Bangalore
                </span>
              </span>
            </button>

            <div className="hidden flex-1 justify-center lg:flex">
              <div className="w-full max-w-xl">{searchBox("search-desktop")}</div>
            </div>

            <nav className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2 lg:ml-0">
              <button
                onClick={() => setView("orders")}
                aria-label="My orders"
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 sm:px-3"
              >
                <span className="relative">
                  <PackageIcon className="h-5 w-5" />
                  {orders.length > 0 && (
                    <span key={orders.length} className="animate-pop absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                      {orders.length}
                    </span>
                  )}
                </span>
                <span className="hidden lg:inline">Orders</span>
              </button>

              <button
                onClick={onWishlistClick}
                aria-label="Wishlist"
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition hover:bg-stone-100 sm:px-3 ${
                  wishlistOnly ? "text-rose-700" : "text-stone-700"
                }`}
              >
                <span className="relative">
                  <HeartIcon filled={wishlistOnly} className="h-5 w-5" />
                  {wishlist.length > 0 && (
                    <span key={wishlist.length} className="animate-pop absolute -right-2 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                      {wishlist.length}
                    </span>
                  )}
                </span>
                <span className="hidden lg:inline">Wishlist</span>
              </button>

              <button
                onClick={() => setCartOpen(true)}
                aria-label="Open cart"
                className="relative flex items-center gap-2 rounded-lg bg-green-800 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-900 sm:px-4"
              >
                <CartIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <span key={cartCount} className="animate-pop flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[11px] font-bold text-green-950">
                    {cartCount}
                  </span>
                )}
              </button>
            </nav>
          </div>

          <div className="pb-3 lg:hidden">{searchBox("search-mobile")}</div>
        </div>

        {/* Category nav */}
        <nav aria-label="Categories" className="border-t border-stone-100">
          <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-3 no-scrollbar sm:px-6">
            {CATEGORIES.map((cat) => {
              const active = view === "home" && category === cat && !wishlistOnly;
              return (
                <button
                  key={cat}
                  onClick={() => onCategory(cat)}
                  className={`relative shrink-0 px-3 py-2.5 text-[13px] font-medium transition ${
                    active ? "text-green-900" : "text-stone-600 hover:text-stone-900"
                  }`}
                >
                  {cat}
                  {active && <span className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-green-800" />}
                </button>
              );
            })}
            <button
              onClick={() => setView("orders")}
              className="ml-auto hidden shrink-0 px-3 py-2.5 text-[13px] font-medium text-stone-600 hover:text-stone-900 sm:block"
            >
              Track your order
            </button>
          </div>
        </nav>
      </div>
      </header>
    </>
  );
}
