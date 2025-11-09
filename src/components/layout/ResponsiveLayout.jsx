import { useEffect, useMemo } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import BottomTabBar from "./BottomTabBar";
import useScreenSize from "../../hooks/useScreenSize";
import { useAppState } from "../../context/AppContext";
import { useNotificationContext } from "../../context/NotificationContext";
import AlertBanner from "../notifications/AlertBanner";

const ResponsiveLayout = () => {
  const { isMobile } = useScreenSize();
  const { tasks, habits } = useAppState();
  const { alerts = [] } = useNotificationContext();

  useEffect(() => {
    if (typeof window === "undefined" || !window.visualViewport) {
      return;
    }
    const viewport = window.visualViewport;
    const handleResize = () => {
      const keyboardHeight = window.innerHeight - viewport.height;
      const isKeyboardOpen = keyboardHeight > 150;
      document.body.classList.toggle("keyboard-open", isKeyboardOpen);
    };
    handleResize();
    viewport.addEventListener("resize", handleResize);
    return () => {
      viewport.removeEventListener("resize", handleResize);
      document.body.classList.remove("keyboard-open");
    };
  }, []);

  const { tasksDueToday, activeStreaks, unreadNotifications } = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const dueToday = tasks.filter(
      (task) => task.dueDate === today && !task.completed
    ).length;
    const streaks = habits.filter((habit) => habit.streak > 0).length;
    const unread = alerts?.length ?? 0;
    return {
      tasksDueToday: dueToday,
      activeStreaks: streaks,
      unreadNotifications: unread,
    };
  }, [alerts, habits, tasks]);

  const contentPadding = isMobile ? "pb-tab-safe" : "pb-12";

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-50">
      {!isMobile && <Sidebar />}
      <div className="flex w-full flex-1 flex-col">
        <Header />
        <main
          className={`flex-1 overflow-y-auto bg-gray-50 transition-all dark:bg-gray-950 ${
            isMobile ? "view-scrollable" : ""
          }`}
        >
          <div
            className={`mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 ${contentPadding}`}
          >
            <AlertBanner />
            <Outlet />
          </div>
        </main>
      </div>
      {isMobile && (
        <BottomTabBar
          tasksDueToday={tasksDueToday}
          activeStreaks={activeStreaks}
          unreadNotifications={unreadNotifications}
        />
      )}
    </div>
  );
};

export default ResponsiveLayout;

