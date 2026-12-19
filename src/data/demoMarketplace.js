import { PRODUCTS } from "./products";
import { load, save } from "../utils/browserStorage";

export const DELIVERY_SETTINGS_KEY = "bb-delivery-settings";
export const PRODUCT_REVIEWS_KEY = "bb-product-reviews";
export const SELLER_REVIEWS_KEY = "bb-seller-reviews";
export const ORDERS_KEY = "bb-orders";
export const ORDER_STATUSES = ["Confirmed", "Packed", "Shipped", "Out for delivery", "Delivered"];

export const defaultDeliverySettings = { fee: 49, freeThreshold: 499 };

export function getDeliverySettings() {
  return load(DELIVERY_SETTINGS_KEY, defaultDeliverySettings);
}

export const sellerApplications = [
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
].map((product) => ({
  gradient: ["#15803d", "#84cc16"],
  rating: 0,
  reviews: 0,
  shelfLife: "See packaging",
  benefits: [],
  status: "Pending",
  ...product,
}));

function withDecisions(records, key) {
  const decisions = load(key, {});
  return records.map((record) => ({ ...record, ...decisions[record.id] }));
}

export function getSellers() {
  return withDecisions(sellerApplications, SELLER_REVIEWS_KEY);
}

const demoProducts = [...submissions, ...PRODUCTS.map((product) => ({ ...product, status: "Live" }))];

export function getProducts() {
  return withDecisions(demoProducts, PRODUCT_REVIEWS_KEY);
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
