import { getAdminOrders } from "./adminDashboard";
import { ORDERS_KEY } from "./demoMarketplace";
import { getFulfillments, PLATFORM_FULFILLMENT, RETURN_WINDOW } from "./demoOrders";
import { recordNotification } from "./demoNotifications";
import { load, save } from "../utils/browserStorage";

export const RETURNS_KEY = "bb-demo-returns";
const PAYOUTS_KEY = "bb-demo-payouts";

export function getReturns() {
  return load(RETURNS_KEY, []);
}

export function canRequestReturn(order) {
  return order.status === "Delivered" && (!order.deliveredAt || Date.now() <= order.deliveredAt + RETURN_WINDOW);
}

export function requestReturn(orderId, reason) {
  const order = load(ORDERS_KEY, []).find(({ id }) => id === orderId);
  const returns = getReturns();
  const note = reason.trim();
  if (!order || !canRequestReturn(order) || !note || note.length > 300 || returns.some((entry) => entry.id === orderId)) {
    return false;
  }
  const requested = { id: orderId, status: "Requested", reason: note, amount: order.total, requestedAt: Date.now() };
  if (!save(RETURNS_KEY, [requested, ...returns])) return false;
  recordNotification("Admin", "Email", `Return requested for order #${orderId}`);
  return true;
}

export function updateReturn(orderId, status, note = "") {
  const returns = getReturns();
  const current = returns.find(({ id }) => id === orderId);
  if (!current) return false;

  const allowed = {
    Requested: ["Approved", "Rejected"],
    Approved: ["Refunded"],
  };
  const reason = note.trim();
  if (!allowed[current.status]?.includes(status) || (status === "Rejected" && !reason)) return false;

  const updated = { ...current, status, decisionReason: reason, updatedAt: Date.now() };
  if (!save(RETURNS_KEY, returns.map((entry) => entry.id === orderId ? updated : entry))) return false;
  recordNotification("Buyer", "WhatsApp", `Return for order #${orderId}: ${status.toLowerCase()}`);
  return true;
}

export function getSettlementEntries() {
  const returns = getReturns();
  const payouts = load(PAYOUTS_KEY, []);
  return getAdminOrders().flatMap((order) => {
    const returnStatus = returns.find(({ id }) => id === order.id)?.status;
    return getFulfillments(order).filter(({ sellerId }) => sellerId !== PLATFORM_FULFILLMENT).map((group) => {
      const id = `${order.id}:${group.sellerId}`;
      const payout = payouts.find((entry) => entry.id === id);
      // Calculate the commission and gateway deduction in whole paise.
      const gross = Math.round(group.subtotal * 100);
      const commission = Math.round(gross * 0.1);
      const gatewayFee = ["UPI", "Demo UPI"].includes(order.customer.payment) ? Math.round(gross * 0.02) : 0;
      const proceeds = gross - commission - gatewayFee;
      const reversal = returnStatus === "Refunded" ? proceeds : 0;
      const remaining = proceeds - reversal - (payout?.amount ?? 0);

      let status = "Awaiting delivery";
      if (payout) status = "Paid";
      else if (returnStatus === "Refunded") status = "Refunded";
      else if (returnStatus === "Requested" || returnStatus === "Approved") status = "Return under review";
      else if (order.status === "Delivered") {
        status = order.deliveredAt && Date.now() > order.deliveredAt + RETURN_WINDOW ? "Ready for payout" : "Return window open";
      }

      return {
        id, orderId: order.id, sellerId: group.sellerId, gross, commission, gatewayFee, reversal,
        remaining, payout, status,
      };
    });
  });
}

export function recordPayout(id) {
  const entry = getSettlementEntries().find((record) => record.id === id);
  if (entry?.status !== "Ready for payout") return false;

  const payouts = load(PAYOUTS_KEY, []);
  if (payouts.some((payout) => payout.id === id)) return false;
  if (!save(PAYOUTS_KEY, [...payouts, { id, amount: entry.remaining, paidAt: Date.now() }])) return false;
  recordNotification("Seller", "WhatsApp", `Demo settlement recorded for order #${entry.orderId}`);
  return true;
}
