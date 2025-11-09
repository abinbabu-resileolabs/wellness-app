import { useMemo, useState } from "react";
import { format, startOfWeek } from "date-fns";
import { useAppActions, useAppState } from "../../context/AppContext";

const WEEK_DAYS = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  const weekStart = startOfWeek(date, { weekStartsOn: 1 });
  const current = new Date(weekStart);
  current.setDate(weekStart.getDate() + index);
  return {
    label: format(current, "EEE"),
    date: current.toISOString().slice(0, 10),
  };
});

const defaultHabitState = {
  name: "",
  frequency: "daily",
  targetDays: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
  reminder: {
    time: "09:00",
    enabled: false,
  },
};

export const HabitTracker = () => {
  const { habits } = useAppState();
  const { addHabit, deleteHabit, recordHabitCompletion } = useAppActions();
  const [form, setForm] = useState(defaultHabitState);

  const today = new Date().toISOString().slice(0, 10);

  const sortedHabits = useMemo(() => {
    return [...habits].sort((a, b) => b.streak - a.streak);
  }, [habits]);

  const handleSubmit = (event) => {
    event.preventDefault();
    addHabit({
      name: form.name.trim(),
      frequency: form.frequency,
      targetDays: form.targetDays,
      reminder: form.reminder,
    });
    setForm(defaultHabitState);
  };

  const toggleReminder = (enabled) => {
    setForm((prev) => ({
      ...prev,
      reminder: {
        ...prev.reminder,
        enabled,
      },
    }));
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Habit Tracker</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Build streaks and stay consistent with your habits.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-1">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Habit name
            </label>
            <input
              required
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="e.g. Hydrate every morning"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Frequency
            </label>
            <select
              value={form.frequency}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, frequency: event.target.value }))
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Reminder time
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={form.reminder.time}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    reminder: {
                      ...prev.reminder,
                      time: event.target.value,
                    },
                  }))
                }
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
              />
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-300">
                <input
                  type="checkbox"
                  checked={form.reminder.enabled}
                  onChange={(event) => toggleReminder(event.target.checked)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                Enabled
              </label>
            </div>
          </div>
        </div>
        <div className="mt-6 flex flex-col gap-3 border-t border-gray-200 pt-4 text-sm dark:border-gray-800 md:flex-row md:items-center md:justify-between md:text-xs">
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Streaks reset if you miss your target days.
          </p>
          <button
            type="submit"
            className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 md:w-auto"
          >
            Add habit
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {sortedHabits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            Add your first habit to start tracking consistency.
          </div>
        ) : (
          sortedHabits.map((habit) => (
            <article
              key={habit.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {habit.name}
                  </h3>
                  <p className="text-xs uppercase tracking-wide text-gray-400">
                    {habit.frequency} • Streak {habit.streak} day(s)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => deleteHabit(habit.id)}
                    className="rounded-lg border border-transparent px-2 py-1 text-xs text-danger transition hover:bg-danger/10"
                  >
                    Remove
                  </button>
                </div>
              </header>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                {habit.reminder.enabled ? (
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-primary">
                    Reminder at {habit.reminder.time}
                  </span>
                ) : (
                  <span className="rounded-full bg-gray-100 px-3 py-1 dark:bg-gray-800">
                    No reminders
                  </span>
                )}
                <span className="rounded-full bg-success/10 px-3 py-1 text-success">
                  {habit.completedDates.includes(today) ? "Completed today" : "Mark today"}
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-7">
                {WEEK_DAYS.map((day) => (
                  <button
                    key={day.date}
                    type="button"
                    onClick={() => recordHabitCompletion(habit.id, day.date)}
                    className={`rounded-xl border px-3 py-2 text-center text-xs transition ${
                      habit.completedDates.includes(day.date)
                        ? "border-success bg-success/10 text-success"
                        : "border-gray-200 text-gray-500 hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <div className="font-semibold">{day.label}</div>
                    <div className="text-[0.65rem] text-gray-400">{day.date.slice(5)}</div>
                  </button>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default HabitTracker;

