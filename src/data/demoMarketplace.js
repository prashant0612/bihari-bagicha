import { PRODUCTS } from "./products";
import { load, save } from "../utils/browserStorage";

export const DELIVERY_SETTINGS_KEY = "bb-delivery-settings";
export const PRODUCT_REVIEWS_KEY = "bb-product-reviews";
export const SELLER_REVIEWS_KEY = "bb-seller-reviews";
export const SELLER_APPLICATIONS_KEY = "bb-seller-applications";
export const PRODUCT_SUBMISSIONS_KEY = "bb-product-submissions";
export const PRODUCT_STOCK_KEY = "bb-product-stock";
export const DEMO_SELLER_KEY = "bb-active-demo-seller";
export const ORDERS_KEY = "bb-orders";
export const ORDER_STATUSES = ["Confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

export const defaultDeliverySettings = { fee: 49, freeThreshold: 499 };

export function getDeliverySettings() {
  return load(DELIVERY_SETTINGS_KEY, defaultDeliverySettings);
}

const sellerApplications = [
  { id: "S101", name: "Mithila Harvest", owner: "Anjali Jha", location: "Madhubani, Bihar", status: "Pending" },
  { id: "S102", name: "Patna Fresh Farms", owner: "Rahul Singh", location: "Patna, Bihar", status: "Pending" },
  { id: "S103", name: "Champaran Greens", owner: "Neha Kumari", location: "Motihari, Bihar", status: "Pending" },
  { id: "S104", name: "Bhagalpur Orchard", owner: "Aman Roy", location: "Bhagalpur, Bihar", status: "Approved" },
];

const submissions = [
  {
    id: "mithila-fox-nuts",
    name: "Roasted Mithila Makhana",
    sellerId: "S101",
    category: "Pantry",
    price: 199,
    mrp: 229,
    unit: "200 g",
    emoji: "🌾",
    origin: "Madhubani, Bihar",
    desc: "Lightly roasted fox nuts from Mithila, ready to snack on.",
  },
  {
    id: "patna-red-spinach",
    name: "Red Spinach",
    sellerId: "S102",
    category: "Saag & Leaves",
    price: 45,
    mrp: 55,
    unit: "250 g",
    emoji: "🥬",
    origin: "Patna, Bihar",
    desc: "Tender red amaranth leaves for a quick saag or stir-fry.",
  },
  {
    id: "bhagalpur-guava",
    name: "Bhagalpur Guava",
    sellerId: "S104",
    category: "Fruits",
    price: 95,
    mrp: 110,
    unit: "500 g",
    emoji: "🍐",
    origin: "Bhagalpur, Bihar",
    desc: "Fresh guavas with firm flesh and a sweet, fragrant centre.",
  },
].map(makeSubmission);

function makeSubmission(product) {
  return {
    gradient: ["#15803d", "#84cc16"],
    rating: 0,
    reviews: 0,
    shelfLife: "See packaging",
    benefits: [],
    status: "Pending",
    stock: 20,
    ...product,
  };
}

function withDecisions(records, key) {
  const decisions = load(key, {});
  return records.map((record) => ({ ...record, ...decisions[record.id] }));
}

export function getSellers() {
  return withDecisions([...sellerApplications, ...load(SELLER_APPLICATIONS_KEY, [])], SELLER_REVIEWS_KEY);
}

const demoProducts = [...submissions, ...PRODUCTS.map((product) => ({ ...product, status: "Live" }))];

export function getProducts() {
  const stock = load(PRODUCT_STOCK_KEY, {});
  const ordered = new Map();
  for (const order of load(ORDERS_KEY, [])) {
    for (const { id, qty } of order.items) {
      ordered.set(id, (ordered.get(id) || 0) + qty);
    }
  }

  const products = withDecisions([...demoProducts, ...load(PRODUCT_SUBMISSIONS_KEY, [])], PRODUCT_REVIEWS_KEY);
  return products.map((product) => {
    if (product.stock === undefined) return product;
    const unitsOrdered = ordered.get(product.id) || 0;
    return {
      ...product,
      unitsOrdered,
      availableStock: Math.max(0, (stock[product.id] ?? product.stock) - unitsOrdered),
    };
  });
}

export function getLiveProducts() {
  const approvedSellers = new Set(getSellers().filter((seller) => seller.status === "Approved").map((seller) => seller.id));
  return getProducts().filter((product) =>
    product.status === "Live" && (!product.sellerId || approvedSellers.has(product.sellerId))
  );
}

export function saveDecision(key, id, status, reason) {
  const decisions = load(key, {});
  return save(key, { ...decisions, [id]: { status, reason } });
}

export function addSellerApplication(fields) {
  const applications = load(SELLER_APPLICATIONS_KEY, []);
  const seller = { ...fields, id: `S${Date.now().toString(36).toUpperCase()}`, status: "Pending" };
  return save(SELLER_APPLICATIONS_KEY, [...applications, seller]) ? seller : null;
}

export function addProductSubmission(sellerId, fields) {
  const seller = getSellers().find(({ id }) => id === sellerId);
  if (seller?.status !== "Approved") return null;

  const product = makeSubmission({
    ...fields,
    id: `product-${Date.now().toString(36)}`,
    sellerId,
    origin: seller.location,
    emoji: "🌿",
  });
  const products = load(PRODUCT_SUBMISSIONS_KEY, []);
  return save(PRODUCT_SUBMISSIONS_KEY, [...products, product]) ? product : null;
}

export function setAvailableStock(sellerId, productId, quantity) {
  const seller = getSellers().find(({ id }) => id === sellerId);
  const product = getProducts().find(({ id }) => id === productId);
  if (seller?.status !== "Approved" || product?.sellerId !== sellerId ||
      !Number.isSafeInteger(quantity) || quantity < 0 || !Number.isSafeInteger(quantity + product.unitsOrdered)) {
    return false;
  }

  const stock = load(PRODUCT_STOCK_KEY, {});
  return save(PRODUCT_STOCK_KEY, { ...stock, [productId]: quantity + product.unitsOrdered });
}
