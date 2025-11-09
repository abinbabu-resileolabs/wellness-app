import {
  Bell,
  CalendarRange,
  CheckSquare,
  HeartPulse,
  Home,
  Settings,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const tabs = [
  {
    id: "dashboard",
    path: "/",
    label: "Home",
    icon: Home,
  },
  {
    id: "tasks",
    path: "/tasks",
    label: "Tasks",
    icon: CheckSquare,
    badgeKey: "tasksDueToday",
  },
  {
    id: "routines",
    path: "/routines",
    label: "Routines",
    icon: CalendarRange,
  },
  {
    id: "wellness",
    path: "/wellness",
    label: "Wellness",
    icon: HeartPulse,
    badgeKey: "activeStreaks",
  },
  {
    id: "notifications",
    path: "/notifications",
    label: "Alerts",
    icon: Bell,
    badgeKey: "unreadNotifications",
  },
  {
    id: "settings",
    path: "/settings",
    label: "Settings",
    icon: Settings,
  },
];

const BottomTabBar = ({
  tasksDueToday = 0,
  unreadNotifications = 0,
  activeStreaks = 0,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const badges = {
    tasksDueToday,
    unreadNotifications,
    activeStreaks,
  };

  const isActive = (path) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      className="bottom-tab-bar fixed bottom-0 left-0 right-0 border-t border-gray-200 bg-white/95 md:hidden dark:border-gray-800 dark:bg-gray-950/95"
      role="tablist"
    >
      <div className="relative mx-auto grid max-w-md grid-cols-6 gap-0.5 px-2 pt-2 pb-[calc(0.75rem+var(--safe-area-inset-bottom))]">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = isActive(tab.path);
          const badgeValue = badges[tab.badgeKey] ?? 0;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center rounded-xl px-1 py-2 text-[11px] font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-950 ${
                active
                  ? "bg-primary/10 text-primary"
                  : "text-gray-500 dark:text-gray-400"
              }`}
            >
              <span className="relative flex h-11 w-11 items-center justify-center">
                <Icon
                  strokeWidth={active ? 2.5 : 2}
                  className="h-6 w-6"
                  aria-hidden
                />
                {badgeValue > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
                    {badgeValue > 9 ? "9+" : badgeValue}
                    <span className="sr-only">
                      {badgeValue} {tab.label} notifications
                    </span>
                  </span>
                )}
              </span>
              <span className="mt-1 truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomTabBar;

