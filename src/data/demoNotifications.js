import { load, save } from "../utils/browserStorage";

const NOTIFICATIONS_KEY = "bb-demo-notifications";

export function getNotifications() {
  return load(NOTIFICATIONS_KEY, []);
}

export function recordNotification(audience, channel, message) {
  const notifications = getNotifications();
  const entry = { audience, channel, message, date: Date.now() };
  save(NOTIFICATIONS_KEY, [entry, ...notifications]);
}
