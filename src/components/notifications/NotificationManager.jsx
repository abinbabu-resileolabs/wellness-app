import { BellRing, ShieldAlert } from "lucide-react";
import { useNotificationContext } from "../../context/NotificationContext";

export const NotificationManager = () => {
  const {
    permission,
    ensurePermission,
    reminderSettings,
    updateReminderSettings,
  } = useNotificationContext();

  const handleChange = (field, value) => {
    updateReminderSettings({
      [field]: value,
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start gap-4">
        <BellRing className="h-8 w-8 text-primary" />
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Notification preferences
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Configure reminders for tasks, routines, and wellness habits.
              </p>
            </div>
            <PermissionBadge status={permission} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Water reminder interval (minutes)
              </label>
              <input
                type="number"
                min={30}
                step={15}
                value={reminderSettings.waterIntervalMinutes}
                onChange={(event) =>
                  handleChange("waterIntervalMinutes", Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Break reminder interval (minutes)
              </label>
              <input
                type="number"
                min={30}
                step={15}
                value={reminderSettings.breakIntervalMinutes}
                onChange={(event) =>
                  handleChange("breakIntervalMinutes", Number(event.target.value))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Daily summary time
              </label>
              <input
                type="time"
                value={reminderSettings.summaryTime}
                onChange={(event) => handleChange("summaryTime", event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
              />
            </div>
          </div>
          <div className="flex flex-col gap-3 rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-2 md:items-center">
              <ShieldAlert className="h-4 w-4 text-warning" />
              <span>
                Notifications require browser permission. Grant access to receive reminders even when the app is not focused.
              </span>
            </div>
            <button
              type="button"
              onClick={ensurePermission}
              className="w-full rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white transition hover:bg-primary/90 md:w-auto"
            >
              Request permission
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

const PermissionBadge = ({ status }) => {
  const styles =
    status === "granted"
      ? "bg-success/10 text-success"
      : status === "denied"
      ? "bg-danger/10 text-danger"
      : "bg-warning/10 text-warning";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${styles}`}>
      {status}
    </span>
  );
};

export default NotificationManager;

