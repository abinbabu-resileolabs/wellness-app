import { NavLink } from "react-router-dom";
import {
  Activity,
  Bell,
  CalendarRange,
  Home,
  ListTodo,
  Settings,
} from "lucide-react";

const navigation = [
  { to: "/", label: "Dashboard", icon: Home, end: true },
  { to: "/tasks", label: "Tasks", icon: ListTodo },
  { to: "/routines", label: "Routines", icon: CalendarRange },
  { to: "/wellness", label: "Wellness", icon: Activity },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const Sidebar = () => {
  return (
    <aside className="hidden h-full w-64 flex-col border-r border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-950 md:flex">
      <div className="mb-10">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white font-semibold">
            PW
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Personalized Wellness Application
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Stay balanced every day
            </p>
          </div>
        </div>
      </div>
      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100"
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="mt-auto rounded-xl bg-gray-100 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
        <p className="font-semibold text-gray-900 dark:text-gray-100">Daily tip</p>
        <p className="mt-1">
          Start your day with a glass of water and a clear plan for your top priority task.
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;

