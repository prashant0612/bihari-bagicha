import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { PRODUCTS } from "../data/products";

export const FREE_DELIVERY_THRESHOLD = 499;
export const DELIVERY_FEE = 49;

const StoreContext = createContext(null);

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable (dummy frontend) */
  }
}

export function StoreProvider({ children }) {
  // ---- catalogue / UI state ----
  const [view, setView] = useState("home"); // home | checkout | success | orders
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickView, setQuickView] = useState(null); // product or null
  const [toast, setToast] = useState("");

  // ---- persisted state ----
  const [cart, setCart] = useState(() => load("bb-cart", [])); // [{id, qty}]
  const [wishlist, setWishlist] = useState(() => load("bb-wishlist", [])); // [id]
  const [orders, setOrders] = useState(() => load("bb-orders", []));
  const [lastOrder, setLastOrder] = useState(null);

  const toastTimer = useRef(null);

  useEffect(() => save("bb-cart", cart), [cart]);
  useEffect(() => save("bb-wishlist", wishlist), [wishlist]);
  useEffect(() => save("bb-orders", orders), [orders]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }, []);

  // ---- derived cart data ----
  const cartItems = useMemo(
    () =>
      cart
        .map((item) => {
          const product = PRODUCTS.find((p) => p.id === item.id);
          return product ? { ...product, qty: item.qty, lineTotal: product.price * item.qty } : null;
        })
        .filter(Boolean),
    [cart]
  );

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart]);
  const subtotal = useMemo(() => cartItems.reduce((s, i) => s + i.lineTotal, 0), [cartItems]);
  const mrpTotal = useMemo(
    () => cartItems.reduce((s, i) => s + i.mrp * i.qty, 0),
    [cartItems]
  );
  const savings = mrpTotal - subtotal;
  const deliveryFee = subtotal === 0 || subtotal >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const grandTotal = subtotal + deliveryFee;

  const qtyOf = useCallback((id) => cart.find((i) => i.id === id)?.qty || 0, [cart]);
  const inWishlist = useCallback((id) => wishlist.includes(id), [wishlist]);

  // ---- actions ----
  const addToCart = useCallback(
    (product, qty = 1, silent = false) => {
      setCart((prev) => {
        const exists = prev.find((i) => i.id === product.id);
        if (exists) {
          return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i));
        }
        return [...prev, { id: product.id, qty }];
      });
      if (!silent) showToast(`${product.name} added to cart`);
    },
    [showToast]
  );

  const setQty = useCallback((id, qty) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty } : i))
    );
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((i) => i.id !== id));
      const p = PRODUCTS.find((x) => x.id === id);
      if (p) showToast(`${p.name} removed from cart`);
    },
    [showToast]
  );

  const toggleWishlist = useCallback(
    (product) => {
      setWishlist((prev) => {
        const has = prev.includes(product.id);
        showToast(has ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`);
        return has ? prev.filter((id) => id !== product.id) : [...prev, product.id];
      });
    },
    [showToast]
  );

  const placeOrder = useCallback(
    (form) => {
      const order = {
        id: `BB${Date.now().toString().slice(-6)}`,
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        items: cartItems.map(({ id, name, emoji, price, qty, unit }) => ({
          id,
          name,
          emoji,
          price,
          qty,
          unit,
        })),
        subtotal,
        deliveryFee,
        savings,
        total: grandTotal,
        customer: form,
        status: "Confirmed",
        eta: `${form.slot} — ${form.dateLabel}`,
      };
      setOrders((prev) => [order, ...prev]);
      setLastOrder(order);
      setCart([]);
      setCartOpen(false);
      setView("success");
      return order;
    },
    [cartItems, subtotal, deliveryFee, savings, grandTotal]
  );

  const goToShop = useCallback((cat = "All", query = "") => {
    setCategory(cat);
    if (query) setSearchQuery(query);
    setWishlistOnly(false);
    setView("home");
    setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
    }, 60);
  }, []);

  const value = {
    view, setView,
    searchQuery, setSearchQuery,
    category, setCategory,
    sortBy, setSortBy,
    wishlistOnly, setWishlistOnly,
    cartOpen, setCartOpen,
    quickView, setQuickView,
    toast, showToast,
    cartItems, cartCount, subtotal, mrpTotal, savings, deliveryFee, grandTotal,
    qtyOf, inWishlist, wishlist,
    addToCart, setQty, removeFromCart, toggleWishlist,
    orders, lastOrder, placeOrder, goToShop,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
