import { useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { MoonStar, Sun, User } from "lucide-react";
import { useAppActions, useAppState } from "../../context/AppContext";

export const Header = () => {
  const { preferences, tasks } = useAppState();
  const { updatePreferences } = useAppActions();
  const [now, setNow] = useState(() => new Date());
  const location = useLocation();

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const title = useMemo(() => {
    switch (location.pathname) {
      case "/":
        return "Dashboard";
      case "/tasks":
        return "Tasks";
      case "/routines":
        return "Routines";
      case "/wellness":
        return "Wellness";
      case "/notifications":
        return "Notifications";
      case "/settings":
        return "Settings";
      default:
        return "Wellness & Productivity";
    }
  }, [location.pathname]);

  const overdueCount = tasks.filter(
    (task) => task.dueDateTime && !task.completed && new Date(task.dueDateTime) < new Date()
  ).length;

  const toggleTheme = () => {
    const next =
      preferences.theme === "dark" ? "light" : preferences.theme === "light" ? "system" : "dark";
    updatePreferences({ theme: next });
  };

  return (
    <header className="sticky top-0 z-30 flex flex-col gap-3 border-b border-gray-200 bg-white/95 px-4 pb-3 pt-[calc(env(safe-area-inset-top,0px)+0.75rem)] backdrop-blur transition dark:border-gray-800 dark:bg-gray-950/95 md:gap-4 md:px-6 md:pb-4 md:pt-[calc(env(safe-area-inset-top,0px)+1rem)] lg:px-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900 dark:text-gray-100 md:text-2xl">
            {title}
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 md:text-sm">
            {now.toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <div className="rounded-full border border-gray-200 px-3 py-1 text-[11px] text-gray-500 dark:border-gray-700 dark:text-gray-300 md:text-xs">
            Overdue tasks: {overdueCount}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full border border-gray-200 p-2 text-gray-500 transition hover:text-primary dark:border-gray-700 dark:text-gray-300"
            title={`Theme: ${preferences.theme}`}
          >
            {preferences.theme === "dark" ? (
              <MoonStar className="h-5 w-5 md:h-6 md:w-6" />
            ) : (
              <Sun className="h-5 w-5 md:h-6 md:w-6" />
            )}
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary md:h-10 md:w-10">
            <User className="h-5 w-5 md:h-6 md:w-6" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

