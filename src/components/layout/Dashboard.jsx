import { useMemo } from "react";
import { format } from "date-fns";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, ListTodo, Sparkles } from "lucide-react";
import { useAppState } from "../../context/AppContext";
import { isUpcoming, toDisplayDate } from "../../utils/dateHelpers";

export const Dashboard = () => {
  const { tasks, routines, wellnessEntries, habits } = useAppState();

  const today = new Date().toISOString().slice(0, 10);

  const todayTasks = useMemo(() => {
    return tasks
      .filter((task) => task.dueDate === today && !task.completed)
      .slice(0, 5);
  }, [tasks, today]);

  const upcomingRoutines = useMemo(() => {
    const now = new Date();
    return routines
      .filter((routine) => routine.enabled)
      .flatMap((routine) =>
        routine.timeBlocks.map((block) => ({
          routineId: routine.id,
          routineName: routine.name,
          ...block,
        }))
      )
      .filter((block) => isUpcoming(`${format(now, "yyyy-MM-dd")}T${block.startTime}:00`, 120))
      .slice(0, 5);
  }, [routines]);

  const latestEntry =
    [...wellnessEntries].sort((a, b) => (a.date < b.date ? 1 : -1))[0] ?? null;

  const wellnessTrend = useMemo(() => {
    const recent = [...wellnessEntries].sort((a, b) => (a.date > b.date ? 1 : -1)).slice(-7);
    return recent.map((entry) => ({
      date: toDisplayDate(entry.date, "MMM d"),
      Mood: entry.mood ?? 0,
      Sleep: entry.sleepHours ?? 0,
      Water: entry.waterIntake ?? 0,
    }));
  }, [wellnessEntries]);

  const activeStreaks = habits.filter((habit) => habit.streak > 0).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Tasks due today"
          value={todayTasks.length}
          icon={<ListTodo className="h-6 w-6 text-primary" />}
        />
        <MetricCard
          label="Upcoming routines"
          value={upcomingRoutines.length}
          icon={<Clock className="h-6 w-6 text-success" />}
        />
        <MetricCard
          label="Logged wellness entries"
          value={wellnessEntries.length}
          icon={<Sparkles className="h-6 w-6 text-warning" />}
        />
        <MetricCard
          label="Active habit streaks"
          value={activeStreaks}
          icon={<Sparkles className="h-6 w-6 text-primary" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <SectionHeader
            title="Today's focus"
            subtitle="High priority tasks scheduled for today."
          />
          {todayTasks.length === 0 ? (
            <EmptyState message="No pending tasks today. Great job staying on track!" />
          ) : (
            <ul className="mt-4 space-y-3">
              {todayTasks.map((task) => (
                <li
                  key={task.id}
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm dark:border-gray-800"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">{task.title}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {task.category} • Priority {task.priority}
                    </p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {task.dueTime || "All day"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <SectionHeader
            title="Upcoming routines"
            subtitle="Next scheduled routines in the next 2 hours."
          />
          {upcomingRoutines.length === 0 ? (
            <EmptyState message="No routines scheduled soon. Consider adding a focus block." />
          ) : (
            <ul className="mt-4 space-y-3">
              {upcomingRoutines.map((block) => (
                <li
                  key={`${block.routineId}-${block.startTime}`}
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 text-sm dark:border-gray-800"
                >
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {block.activity || "Planned block"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{block.routineName}</p>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {block.startTime} - {block.endTime}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <SectionHeader title="Wellness snapshot" subtitle="Latest logged wellness metrics." />
          {latestEntry ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Snapshot label="Mood" value={latestEntry.mood ?? "—"} />
              <Snapshot label="Water intake" value={`${latestEntry.waterIntake ?? 0} ml`} />
              <Snapshot label="Sleep" value={`${latestEntry.sleepHours ?? 0} hrs`} />
              <Snapshot label="Exercise" value={`${latestEntry.exerciseMinutes ?? 0} min`} />
            </div>
          ) : (
            <EmptyState message="Log your wellness metrics to generate insights." />
          )}
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <SectionHeader title="Wellness trends" subtitle="Track progress over the last week." />
          <div className="mt-4 h-56 w-full sm:h-60">
            <ResponsiveContainer>
              <AreaChart data={wellnessTrend}>
                <XAxis dataKey="date" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="Mood"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="Sleep"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.12}
                />
                <Area
                  type="monotone"
                  dataKey="Water"
                  stroke="#F59E0B"
                  fill="#F59E0B"
                  fillOpacity={0.12}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({ label, value, icon }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
    <div className="rounded-full bg-gray-100 p-3 dark:bg-gray-800">{icon}</div>
    <div>
      <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{value}</p>
    </div>
  </div>
);

const SectionHeader = ({ title, subtitle }) => (
  <div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{subtitle}</p>
  </div>
);

const EmptyState = ({ message }) => (
  <div className="mt-4 rounded-xl border border-dashed border-gray-300 px-4 py-6 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-300">
    {message}
  </div>
);

const Snapshot = ({ label, value }) => (
  <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-200">
    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-2 text-xl font-semibold text-gray-900 dark:text-gray-100">{value}</p>
  </div>
);

export default Dashboard;

