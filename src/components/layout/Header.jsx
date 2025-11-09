import { useEffect, useState } from "react";
import { MoonStar, Sun, User } from "lucide-react";
import { useAppActions, useAppState } from "../../context/AppContext";

export const Header = ({ title }) => {
  const { preferences, tasks } = useAppState();
  const { updatePreferences } = useAppActions();
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const overdueCount = tasks.filter(
    (task) => task.dueDateTime && !task.completed && new Date(task.dueDateTime) < new Date()
  ).length;

  const toggleTheme = () => {
    const next =
      preferences.theme === "dark" ? "light" : preferences.theme === "light" ? "system" : "dark";
    updatePreferences({ theme: next });
  };

  return (
    <header className="flex flex-col gap-4 border-b border-gray-200 bg-white px-6 py-4 dark:border-gray-800 dark:bg-gray-950">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {now.toLocaleDateString(undefined, {
              weekday: "long",
              month: "short",
              day: "numeric",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-500 dark:border-gray-700 dark:text-gray-300">
            Overdue tasks: {overdueCount}
          </div>
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-full border border-gray-200 p-2 text-gray-500 transition hover:text-primary dark:border-gray-700 dark:text-gray-300"
            title={`Theme: ${preferences.theme}`}
          >
            {preferences.theme === "dark" ? <MoonStar className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
            <User className="h-5 w-5" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

