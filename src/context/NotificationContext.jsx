import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useNotifications } from "../hooks/useNotifications";
import { useAppActions, useAppState } from "./AppContext";
import { combineDateAndTime } from "../utils/dateHelpers";

const NotificationContext = createContext(null);

const createAlert = (message, tone = "info") => ({
  id: `${tone}-${Math.random().toString(16).slice(2, 8)}`,
  message,
  tone,
});

export const NotificationProvider = ({ children }) => {
  const state = useAppState();
  const { tasks, routines, habits, notifications } = state;
  const { updateNotificationPreferences } = useAppActions();
  const notificationApi = useNotifications();
  const {
    permission,
    requestPermission,
    notify,
    schedule,
    cancel,
    cancelAll,
  } = notificationApi;
  const [alerts, setAlerts] = useState([]);
  const intervalRefs = useRef({
    waterInterval: null,
    breakInterval: null,
    summaryTimeout: null,
  });

  useEffect(() => {
    if (
      permission !== notifications.permission &&
      permission !== "default"
    ) {
      updateNotificationPreferences({
        permission,
      });
    }
  }, [permission, notifications.permission, updateNotificationPreferences]);

  const pushAlert = useCallback((message, tone = "info") => {
    setAlerts((current) => [...current, createAlert(message, tone)]);
  }, []);

  const dismissAlert = useCallback((id) => {
    setAlerts((current) => current.filter((alert) => alert.id !== id));
  }, []);

  const ensurePermission = useCallback(async () => {
    const result = await requestPermission();
    if (result !== "granted") {
      pushAlert(
        "Enable browser notifications in settings to receive reminders.",
        "warning"
      );
    }
    return result;
  }, [requestPermission, pushAlert]);

  useEffect(() => {
    if (permission !== "granted") {
      cancelAll();
      return;
    }

    cancelAll();

    const todayDay = new Date()
      .toLocaleDateString("en-US", { weekday: "long" })
      .toLowerCase();

    tasks
      .filter((task) => task.reminderSettings?.enabled && task.dueDateTime && !task.completed)
      .forEach((task) => {
        task.reminderSettings.intervals?.forEach((minutes) => {
          const when = new Date(new Date(task.dueDateTime).getTime() - minutes * 60_000);
          if (when > new Date()) {
            schedule({
              id: `task-${task.id}-${minutes}`,
              title: `Upcoming: ${task.title}`,
              body: `${minutes} minute reminder`,
              when,
              data: { type: "task", taskId: task.id },
            });
          }
        });
      });

    const today = new Date().toISOString().slice(0, 10);
    routines
      .filter((routine) => routine.enabled)
      .forEach((routine) => {
        if (!routine.recurringDays.includes(todayDay)) {
          return;
        }
        routine.timeBlocks.forEach((block) => {
          const when = combineDateAndTime(today, block.startTime);
          if (when && when > new Date()) {
            schedule({
              id: `routine-${routine.id}-${block.id}`,
              title: `${routine.name} starts soon`,
              body: block.activity || "Routine starting",
              when,
              data: { type: "routine", routineId: routine.id },
            });
          }
        });
      });

    habits
      .filter((habit) => habit.reminder?.enabled)
      .forEach((habit) => {
        const when = combineDateAndTime(today, habit.reminder.time);
        if (when && when > new Date()) {
          schedule({
            id: `habit-${habit.id}`,
            title: `Habit reminder: ${habit.name}`,
            body: "Keep your streak alive today!",
            when,
            data: { type: "habit", habitId: habit.id },
          });
        }
      });
  }, [cancelAll, habits, permission, routines, schedule, tasks]);

  useEffect(() => {
    const clearIntervals = () => {
      if (intervalRefs.current.waterInterval) {
        clearInterval(intervalRefs.current.waterInterval);
      }
      if (intervalRefs.current.breakInterval) {
        clearInterval(intervalRefs.current.breakInterval);
      }
      if (intervalRefs.current.summaryTimeout) {
        clearTimeout(intervalRefs.current.summaryTimeout);
      }
      intervalRefs.current = {
        waterInterval: null,
        breakInterval: null,
        summaryTimeout: null,
      };
    };

    if (permission !== "granted") {
      clearIntervals();
      return clearIntervals;
    }

    clearIntervals();

    intervalRefs.current.waterInterval = setInterval(() => {
      notify("Hydration break", {
        body: "Take a moment to drink water.",
        data: { type: "wellness", category: "water" },
      });
    }, notifications.reminders.waterIntervalMinutes * 60_000);

    intervalRefs.current.breakInterval = setInterval(() => {
      notify("Time to stretch", {
        body: "Stand up and take a mindful break.",
        data: { type: "wellness", category: "break" },
      });
    }, notifications.reminders.breakIntervalMinutes * 60_000);

    const scheduleSummary = () => {
      const [hours, minutes] = notifications.reminders.summaryTime.split(":").map(Number);
      const next = new Date();
      next.setHours(hours ?? 20, minutes ?? 0, 0, 0);
      if (next <= new Date()) {
        next.setDate(next.getDate() + 1);
      }
      intervalRefs.current.summaryTimeout = setTimeout(() => {
        notify("Daily summary ready", {
          body: "Review your accomplishments and plan for tomorrow.",
          data: { type: "summary" },
        });
        scheduleSummary();
      }, next.getTime() - Date.now());
    };
    scheduleSummary();

    return clearIntervals;
  }, [notify, notifications.reminders, permission]);

  const value = useMemo(
    () => ({
      permission,
      ensurePermission,
      notify,
      schedule,
      cancel,
      cancelAll,
      alerts,
      dismissAlert,
      pushAlert,
      reminderSettings: notifications.reminders,
      updateReminderSettings: (updates) =>
        updateNotificationPreferences({
          reminders: {
            ...notifications.reminders,
            ...updates,
          },
        }),
    }),
    [
      alerts,
      dismissAlert,
      ensurePermission,
      cancel,
      cancelAll,
      notify,
      permission,
      schedule,
      notifications.reminders,
      pushAlert,
      updateNotificationPreferences,
    ]
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotificationContext must be used within NotificationProvider"
    );
  }
  return context;
};

