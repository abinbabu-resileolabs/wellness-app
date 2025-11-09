import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Outlet,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./components/layout/Dashboard";
import TaskList from "./components/tasks/TaskList";
import RoutineBuilder from "./components/routines/RoutineBuilder";
import TimeTable from "./components/routines/TimeTable";
import HabitTracker from "./components/routines/HabitTracker";
import MoodTracker from "./components/wellness/MoodTracker";
import WaterTracker from "./components/wellness/WaterTracker";
import SleepLog from "./components/wellness/SleepLog";
import WellnessSuggestions from "./components/wellness/WellnessSuggestions";
import NotificationManager from "./components/notifications/NotificationManager";
import AlertBanner from "./components/notifications/AlertBanner";
import { AppProvider, useAppActions, useAppState } from "./context/AppContext";
import { NotificationProvider } from "./context/NotificationContext";
import {
  clearAppData,
  exportData,
  importData,
} from "./utils/storage";

const AppShell = () => {
  const location = useLocation();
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

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
            <AlertBanner />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

const RoutinesView = () => (
  <div className="space-y-6">
    <RoutineBuilder />
    <TimeTable />
    <HabitTracker />
  </div>
);

const WellnessView = () => (
  <div className="space-y-6">
    <div className="grid gap-6 lg:grid-cols-2">
      <MoodTracker />
      <WaterTracker />
    </div>
    <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <SleepLog />
      <WellnessSuggestions />
    </div>
  </div>
);

const NotificationsView = () => (
  <div className="space-y-6">
    <NotificationManager />
  </div>
);

const SettingsView = () => {
  const { hydrate, reset, updatePreferences } = useAppActions();
  const { preferences } = useAppState();
  const [status, setStatus] = useState(null);

  const handleExport = () => {
    const data = exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `wellness-todo-backup-${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setStatus({ tone: "success", message: "Data exported successfully." });
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const data = await importData(file);
      hydrate(data);
      setStatus({ tone: "success", message: "Data imported successfully." });
    } catch (error) {
      setStatus({
        tone: "danger",
        message: error.message ?? "Import failed. Please check the file.",
      });
    } finally {
      event.target.value = "";
    }
  };

  const handleClear = () => {
    clearAppData();
    reset();
    setStatus({ tone: "warning", message: "All data cleared. Start fresh!" });
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Theme preferences
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Choose how the application adapts to your environment.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {["system", "light", "dark"].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => updatePreferences({ theme: mode })}
              className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                preferences.theme === mode
                  ? "bg-primary text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Data management
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Export a backup, import previous data, or clear everything for a fresh start.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            Export data
          </button>
          <label className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300">
            Import data
            <input
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-danger/40 px-4 py-2 text-sm font-semibold text-danger transition hover:bg-danger/10"
          >
            Clear all data
          </button>
        </div>
        {status && (
          <div
            className={`rounded-xl border px-4 py-3 text-sm ${
              status.tone === "success"
                ? "border-success/40 bg-success/10 text-success"
                : "border-warning/40 bg-warning/10 text-warning"
            }`}
          >
            {status.message}
          </div>
        )}
      </section>
    </div>
  );
};

const ThemeSynchronizer = () => {
  const { preferences } = useAppState();
  useEffect(() => {
    if (typeof window === "undefined") return;
    const root = document.documentElement;
    const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)");
    const applyTheme = () => {
      const theme =
        preferences.theme === "system"
          ? systemPrefersDark.matches
            ? "dark"
            : "light"
          : preferences.theme;
      root.classList.remove("light", "dark");
      root.classList.add(theme);
    };
    applyTheme();
    const handleChange = () => {
      if (preferences.theme === "system") {
        applyTheme();
      }
    };
    if (systemPrefersDark.addEventListener) {
      systemPrefersDark.addEventListener("change", handleChange);
      return () =>
        systemPrefersDark.removeEventListener("change", handleChange);
    }
    systemPrefersDark.addListener(handleChange);
    return () => systemPrefersDark.removeListener(handleChange);
  }, [preferences.theme]);
  return null;
};

const Providers = ({ children }) => (
  <AppProvider>
    <NotificationProvider>
      {children}
    </NotificationProvider>
  </AppProvider>
);

function App() {
  return (
    <Providers>
      <BrowserRouter>
        <ThemeSynchronizer />
        <Routes>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="tasks" element={<TaskList />} />
            <Route path="routines" element={<RoutinesView />} />
            <Route path="wellness" element={<WellnessView />} />
            <Route path="notifications" element={<NotificationsView />} />
            <Route path="settings" element={<SettingsView />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </Providers>
  );
}

export default App;
