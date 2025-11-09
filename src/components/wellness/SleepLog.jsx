import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppActions, useAppState } from "../../context/AppContext";
import { toDisplayDate } from "../../utils/dateHelpers";

const formatLabel = (value, name) => `${name}: ${value}`;

export const SleepLog = () => {
  const { wellnessEntries } = useAppState();
  const { addWellnessEntry } = useAppActions();
  const today = new Date().toISOString().slice(0, 10);
  const todayEntry =
    wellnessEntries.find((entry) => entry.date === today) ?? {
      sleepHours: 0,
      exerciseMinutes: 0,
    };
  const [sleepHours, setSleepHours] = useState(todayEntry.sleepHours);
  const [exerciseMinutes, setExerciseMinutes] = useState(todayEntry.exerciseMinutes);

  useEffect(() => {
    setSleepHours(todayEntry.sleepHours ?? 0);
    setExerciseMinutes(todayEntry.exerciseMinutes ?? 0);
  }, [todayEntry.sleepHours, todayEntry.exerciseMinutes]);

  const data = useMemo(() => {
    const sorted = [...wellnessEntries].sort((a, b) => (a.date > b.date ? 1 : -1));
    const recent = sorted.slice(-10);
    return recent.map((entry) => ({
      date: toDisplayDate(entry.date, "MMM d"),
      Sleep: entry.sleepHours ?? 0,
      Exercise: entry.exerciseMinutes ?? 0,
    }));
  }, [wellnessEntries]);

  const handleSave = () => {
    addWellnessEntry({
      ...todayEntry,
      date: today,
      sleepHours: Number(sleepHours),
      exerciseMinutes: Number(exerciseMinutes),
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Sleep & activity
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track how much you rest and move to keep your energy balanced.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
        >
          Save today
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Sleep duration (hours)
          </label>
          <input
            type="number"
            min="0"
            max="12"
            step="0.5"
            value={sleepHours}
            onChange={(event) => setSleepHours(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Exercise minutes
          </label>
          <input
            type="number"
            min="0"
            max="300"
            step="5"
            value={exerciseMinutes}
            onChange={(event) => setExerciseMinutes(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
          />
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <AreaChart data={data}>
            <XAxis
              dataKey="date"
              stroke="#9CA3AF"
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
              fontSize={12}
            />
            <YAxis
              stroke="#9CA3AF"
              tickLine={false}
              axisLine={{ stroke: "#E5E7EB" }}
              fontSize={12}
            />
            <Tooltip formatter={formatLabel} />
            <Area
              type="monotone"
              dataKey="Sleep"
              stroke="#3B82F6"
              fill="#3B82F6"
              fillOpacity={0.12}
            />
            <Area
              type="monotone"
              dataKey="Exercise"
              stroke="#10B981"
              fill="#10B981"
              fillOpacity={0.12}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
};

export default SleepLog;

