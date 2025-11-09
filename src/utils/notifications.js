import { parseDate } from "./dateHelpers";

const scheduled = new Map();

export const canUseNotifications = () =>
  typeof window !== "undefined" && "Notification" in window;

export const getPermission = () => {
  if (!canUseNotifications()) return "denied";
  return Notification.permission;
};

export const requestPermission = async () => {
  if (!canUseNotifications()) return "denied";
  if (Notification.permission === "granted") return "granted";
  if (Notification.permission === "denied") return "denied";
  try {
    return await Notification.requestPermission();
  } catch (error) {
    console.error("Notification permission request failed", error);
    return "denied";
  }
};

export const showNotification = (title, options = {}) => {
  if (!canUseNotifications()) return null;
  if (Notification.permission !== "granted") return null;
  try {
    const notification = new Notification(title, {
      icon: "/vite.svg",
      badge: "/vite.svg",
      requireInteraction: false,
      silent: false,
      ...options,
    });
    return notification;
  } catch (error) {
    console.error("Failed to show notification", error);
    return null;
  }
};

export const scheduleNotification = ({
  id,
  title,
  body,
  when,
  data,
  onClick,
}) => {
  if (scheduled.has(id)) {
    cancelNotification(id);
  }

  const executionDate = parseDate(when);
  if (!executionDate) return;

  const delay = executionDate.getTime() - Date.now();
  if (delay <= 0) {
    const notification = showNotification(title, { body, data });
    if (notification && onClick) {
      notification.onclick = (event) => onClick(event, data);
    }
    return;
  }

  const timeoutId = setTimeout(() => {
    const notification = showNotification(title, { body, data });
    if (notification && onClick) {
      notification.onclick = (event) => onClick(event, data);
    }
    scheduled.delete(id);
  }, delay);

  scheduled.set(id, timeoutId);
};

export const cancelNotification = (id) => {
  if (!scheduled.has(id)) return;
  clearTimeout(scheduled.get(id));
  scheduled.delete(id);
};

export const clearAllNotifications = () => {
  scheduled.forEach((timeoutId) => clearTimeout(timeoutId));
  scheduled.clear();
};

