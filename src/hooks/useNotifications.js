import { useCallback, useEffect, useRef, useState } from "react";
import {
  canUseNotifications,
  cancelNotification,
  clearAllNotifications,
  getPermission,
  requestPermission as requestBrowserPermission,
  scheduleNotification,
  showNotification,
} from "../utils/notifications";

export const useNotifications = () => {
  const [permission, setPermission] = useState(() => getPermission());
  const scheduledIds = useRef(new Set());

  useEffect(() => {
    if (!canUseNotifications()) {
      setPermission("denied");
    }
  }, []);

  const requestPermission = useCallback(async () => {
    const result = await requestBrowserPermission();
    setPermission(result);
    return result;
  }, []);

  const notify = useCallback(
    (title, options) => {
      if (!canUseNotifications()) return null;
      if (permission !== "granted") return null;
      return showNotification(title, options);
    },
    [permission]
  );

  const schedule = useCallback(
    (config) => {
      if (!canUseNotifications()) return;
      if (permission !== "granted") return;
      scheduleNotification(config);
      scheduledIds.current.add(config.id);
    },
    [permission]
  );

  const cancel = useCallback((id) => {
    cancelNotification(id);
    scheduledIds.current.delete(id);
  }, []);

  const cancelAll = useCallback(() => {
    clearAllNotifications();
    scheduledIds.current.clear();
  }, []);

  return {
    permission,
    requestPermission,
    notify,
    schedule,
    cancel,
    cancelAll,
  };
};

export default useNotifications;

