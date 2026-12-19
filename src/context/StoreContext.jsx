import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  DELIVERY_SETTINGS_KEY, getDeliverySettings, getLiveProducts, ORDERS_KEY,
  PRODUCT_REVIEWS_KEY, PRODUCT_STOCK_KEY, PRODUCT_SUBMISSIONS_KEY, SELLER_REVIEWS_KEY,
} from "../data/demoMarketplace";
import { recordNotification } from "../data/demoNotifications";
import { load, save } from "../utils/browserStorage";
import { inr } from "../utils/format";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  // ---- catalogue / UI state ----
  const [view, setView] = useState("home"); // home | checkout | success | orders
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("popular");
  const [wishlistOnly, setWishlistOnly] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [quickViewProduct, setQuickView] = useState(null);
  const [toast, setToast] = useState("");

  // ---- persisted state ----
  const [cart, setCart] = useState(() => load("bb-cart", [])); // [{id, qty}]
  const [wishlist, setWishlist] = useState(() => load("bb-wishlist", [])); // [id]
  const [orders, setOrders] = useState(() => load(ORDERS_KEY, []));
  const [products, setProducts] = useState(getLiveProducts);
  const [deliverySettings, setDeliverySettings] = useState(getDeliverySettings);
  const [lastOrder, setLastOrder] = useState(null);

  const toastTimer = useRef(null);

  useEffect(() => {
    save("bb-cart", cart);
  }, [cart]);

  useEffect(() => {
    save("bb-wishlist", wishlist);
  }, [wishlist]);
  useEffect(() => {
    function syncDemoData({ key }) {
      if (key === ORDERS_KEY || key === null) setOrders(load(ORDERS_KEY, []));
      if (key === DELIVERY_SETTINGS_KEY || key === null) setDeliverySettings(getDeliverySettings());
      if ([ORDERS_KEY, PRODUCT_REVIEWS_KEY, PRODUCT_STOCK_KEY, PRODUCT_SUBMISSIONS_KEY, SELLER_REVIEWS_KEY, null].includes(key)) {
        setProducts(getLiveProducts());
      }
    }
    window.addEventListener("storage", syncDemoData);
    return () => window.removeEventListener("storage", syncDemoData);
  }, []);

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
          const product = products.find((p) => p.id === item.id);
          return product ? { ...product, qty: item.qty, lineTotal: product.price * item.qty } : null;
        })
        .filter(Boolean),
    [cart, products]
  );

  const cartCount = useMemo(() => cartItems.reduce((s, i) => s + i.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((s, i) => s + i.lineTotal, 0), [cartItems]);
  const mrpTotal = useMemo(
    () => cartItems.reduce((s, i) => s + i.mrp * i.qty, 0),
    [cartItems]
  );
  const savings = mrpTotal - subtotal;
  const { fee, freeThreshold } = deliverySettings;
  const freeDeliveryThreshold = fee === 0 ? 0 : freeThreshold;
  const deliveryFee = subtotal === 0 || subtotal >= freeDeliveryThreshold ? 0 : fee;
  const freeDeliveryMessage = freeDeliveryThreshold === 0
    ? "Free delivery on all orders"
    : `Free delivery on orders of ${inr(freeDeliveryThreshold)} or more`;
  const grandTotal = subtotal + deliveryFee;
  const quickView = products.find((product) => product.id === quickViewProduct?.id) ?? null;

  const qtyOf = useCallback((id) => cart.find((i) => i.id === id)?.qty || 0, [cart]);
  const inWishlist = useCallback((id) => wishlist.includes(id), [wishlist]);

  // ---- actions ----
  const addToCart = useCallback(
    (product, qty = 1, silent = false) => {
      const current = products.find(({ id }) => id === product.id);
      if (!current || qtyOf(product.id) + qty > (current.availableStock ?? Infinity)) {
        showToast("Not enough stock for that quantity");
        return false;
      }
      setCart((prev) => {
        const exists = prev.find((i) => i.id === product.id);
        if (exists) {
          return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i));
        }
        return [...prev, { id: product.id, qty }];
      });
      if (!silent) showToast(`${product.name} added to cart`);
      return true;
    },
    [products, qtyOf, showToast]
  );

  const setQty = useCallback((id, qty) => {
    const product = products.find((entry) => entry.id === id);
    const exceedsStock = qty > (product?.availableStock ?? Infinity) && qty >= qtyOf(id);
    if (qty > 0 && (!product || exceedsStock)) {
      showToast("Not enough stock for that quantity");
      return;
    }
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, qty } : i))
    );
  }, [products, qtyOf, showToast]);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((i) => i.id !== id));
      const p = products.find((x) => x.id === id);
      if (p) showToast(`${p.name} removed from cart`);
    },
    [products, showToast]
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
      const latestProducts = getLiveProducts();
      const latestSettings = getDeliverySettings();
      const available = new Map(latestProducts.map((product) => [product.id, product]));
      const hasUnavailableItem = cartItems.some(({ id, qty }) => {
        const product = available.get(id);
        return !product || qty > (product.availableStock ?? Infinity);
      });
      const priceChanged = cartItems.some(({ id, price, mrp }) => {
        const product = available.get(id);
        return product && (product.price !== price || product.mrp !== mrp);
      });
      if (!cartItems.length || hasUnavailableItem || priceChanged || latestSettings.fee !== fee || latestSettings.freeThreshold !== freeThreshold) {
        setProducts(latestProducts);
        setDeliverySettings(latestSettings);
        return "Availability or delivery charges changed. Review your cart before placing the order.";
      }

      const order = {
        id: `BB${Date.now().toString(36).toUpperCase()}`,
        date: new Date().toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
        items: cartItems.map(({ id, name, emoji, price, qty, unit, sellerId }) => ({
          id,
          name,
          emoji,
          price,
          qty,
          unit,
          sellerId,
        })),
        subtotal,
        deliveryFee,
        savings,
        total: grandTotal,
        customer: form,
        status: "Confirmed",
        eta: `${form.slot} — ${form.dateLabel}`,
      };
      const nextOrders = [order, ...load(ORDERS_KEY, orders)];
      if (!save(ORDERS_KEY, nextOrders)) return "This browser couldn’t save the demo order.";
      recordNotification("Buyer", "WhatsApp", `Order #${order.id} confirmed`);
      if (order.items.some(({ sellerId }) => sellerId)) {
        recordNotification("Seller", "WhatsApp", `New seller order in #${order.id}`);
      }
      setOrders(nextOrders);
      setProducts(getLiveProducts());
      setLastOrder(order);
      setCart([]);
      setCartOpen(false);
      setView("success");
      return null;
    },
    [cartItems, subtotal, deliveryFee, savings, grandTotal, orders, fee, freeThreshold]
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
    products, freeDeliveryThreshold, freeDeliveryMessage,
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
