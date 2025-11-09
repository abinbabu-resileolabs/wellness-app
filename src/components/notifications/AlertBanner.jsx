import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useNotificationContext } from "../../context/NotificationContext";

const iconByTone = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: AlertCircle,
};

const styleByTone = {
  info: "border-primary/30 bg-primary/5 text-primary",
  success: "border-success/30 bg-success/5 text-success",
  warning: "border-warning/30 bg-warning/5 text-warning",
  danger: "border-danger/30 bg-danger/5 text-danger",
};

export const AlertBanner = () => {
  const { alerts, dismissAlert } = useNotificationContext();

  if (alerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-2">
      {alerts.map((alert) => {
        const Icon = iconByTone[alert.tone] ?? Info;
        return (
          <div
            key={alert.id}
            className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm ${styleByTone[alert.tone]}`}
          >
            <div className="flex items-center gap-2">
              <Icon className="h-4 w-4" />
              <span>{alert.message}</span>
            </div>
            <button
              type="button"
              onClick={() => dismissAlert(alert.id)}
              className="rounded-full p-1 transition hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default AlertBanner;

