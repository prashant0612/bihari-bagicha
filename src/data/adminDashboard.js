import { ORDERS_KEY } from "./demoMarketplace";
import { RETURN_WINDOW } from "./demoOrders";
import { load } from "../utils/browserStorage";

export const SAMPLE_ORDER_STATUS_KEY = "bb-sample-order-status";
const sampleOrders = [
  {
    id: "BB1048",
    customer: { name: "Priya Singh", payment: "Cash on Delivery" },
    items: [{ id: "veg-box", name: "Seasonal vegetable box", qty: 1, price: 649 }],
    total: 649,
    status: "Confirmed",
  },
  {
    id: "BB1047",
    customer: { name: "Amit Kumar", payment: "Cash on Delivery" },
    items: [{ id: "mango-box", name: "Jardalu mango box", qty: 1, price: 1249 }],
    total: 1249,
    status: "Packed",
  },
  {
    id: "BB1046",
    customer: { name: "Sunita Devi", payment: "Demo UPI" },
    items: [{ id: "pantry-box", name: "Mithila pantry box", qty: 1, price: 899 }],
    total: 899,
    status: "Shipped",
  },
  {
    id: "BB1045",
    customer: { name: "Neha Sharma", payment: "Demo UPI" },
    items: [{ id: "greens-box", sellerId: "S104", name: "Bihar greens box", qty: 1, price: 549 }],
    total: 549,
    status: "Delivered",
    deliveredAt: Date.now() - RETURN_WINDOW - 24 * 60 * 60 * 1000,
  },
];

export function getAdminOrders() {
  const statuses = load(SAMPLE_ORDER_STATUS_KEY, {});
  return [
    ...load(ORDERS_KEY, []),
    ...sampleOrders.map((order) => ({ ...order, status: statuses[order.id] || order.status, sample: true })),
  ];
}
