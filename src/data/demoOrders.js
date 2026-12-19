import { ORDERS_KEY, ORDER_STATUSES } from "./demoMarketplace";
import { load, save } from "../utils/browserStorage";

export const PLATFORM_FULFILLMENT = "platform";
export const RETURN_WINDOW = 3 * 24 * 60 * 60 * 1000;

export function getFulfillments(order) {
  const groups = new Map();
  for (const item of order.items) {
    const sellerId = item.sellerId || PLATFORM_FULFILLMENT;
    if (!groups.has(sellerId)) groups.set(sellerId, []);
    groups.get(sellerId).push(item);
  }

  return [...groups].map(([sellerId, items]) => ({
    sellerId,
    items,
    status: order.fulfillments?.[sellerId]?.status ?? order.status,
    deliveredAt: order.fulfillments?.[sellerId]?.deliveredAt ?? order.deliveredAt,
    subtotal: items.reduce((sum, item) => sum + item.price * item.qty, 0),
  }));
}

export function nextOrderStatus(status) {
  const step = ORDER_STATUSES.indexOf(status);
  return step >= 0 ? ORDER_STATUSES[step + 1] : undefined;
}

export function advanceOrder(orderId, expectedStatus, sellerId) {
  const orders = load(ORDERS_KEY, []);
  const order = orders.find(({ id }) => id === orderId);
  if (!order) return null;

  const groups = getFulfillments(order);
  const current = sellerId ? groups.find((group) => group.sellerId === sellerId)?.status : order.status;
  const next = nextOrderStatus(current);
  if (current !== expectedStatus || !next) return null;

  const now = Date.now();
  const fulfillments = {};
  for (const group of groups) {
    const advances = group.status === current && (!sellerId || group.sellerId === sellerId);
    fulfillments[group.sellerId] = {
      status: advances ? next : group.status,
      deliveredAt: advances && next === "Delivered" ? now : group.deliveredAt,
    };
  }

  const progress = Object.values(fulfillments).map(({ status }) => ORDER_STATUSES.indexOf(status));
  const status = progress.length > 0 ? ORDER_STATUSES[Math.min(...progress)] : next;
  const updated = { ...order, fulfillments, status, deliveredAt: status === "Delivered" ? now : undefined };
  return save(ORDERS_KEY, orders.map((entry) => entry.id === orderId ? updated : entry)) ? updated : null;
}
