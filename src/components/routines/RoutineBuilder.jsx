import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useAppActions, useAppState } from "../../context/AppContext";
import { clampTimeBlock } from "../../utils/dateHelpers";

const ROUTINE_TYPES = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
];

const WEEK_DAYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

const COLOR_OPTIONS = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#EF4444",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
  "#14B8A6",
];

const emptyTimeBlock = () => ({
  id: Math.random().toString(16).slice(2, 9),
  startTime: "07:00",
  endTime: "07:30",
  activity: "",
  color: COLOR_OPTIONS[Math.floor(Math.random() * COLOR_OPTIONS.length)],
});

const createRoutineState = (routine) => ({
  id: routine?.id ?? null,
  name: routine?.name ?? "",
  type: routine?.type ?? "morning",
  recurringDays: routine?.recurringDays ?? ["monday", "tuesday", "wednesday", "thursday", "friday"],
  enabled: routine?.enabled ?? true,
  timeBlocks: routine?.timeBlocks?.length ? routine.timeBlocks : [emptyTimeBlock()],
});

export const RoutineBuilder = () => {
  const { routines } = useAppState();
  const { addRoutine, updateRoutine, deleteRoutine, toggleRoutine } = useAppActions();
  const [form, setForm] = useState(createRoutineState());
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setForm(createRoutineState());
    }
  }, [isEditing]);

  const orderedRoutines = useMemo(() => {
    const typeOrder = { morning: 0, afternoon: 1, evening: 2 };
    return [...routines].sort((a, b) => {
      const typeDiff = typeOrder[a.type] - typeOrder[b.type];
      if (typeDiff !== 0) return typeDiff;
      return a.name.localeCompare(b.name);
    });
  }, [routines]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const payload = {
      name: form.name.trim(),
      type: form.type,
      recurringDays: form.recurringDays,
      enabled: form.enabled,
      timeBlocks: form.timeBlocks.map((block) => ({
        ...block,
        ...clampTimeBlock(block.startTime, block.endTime),
      })),
    };
    if (isEditing) {
      updateRoutine(form.id, payload);
    } else {
      addRoutine(payload);
    }
    setIsEditing(false);
    setForm(createRoutineState());
  };

  const handleEdit = (routine) => {
    setForm(createRoutineState(routine));
    setIsEditing(true);
  };

  const handleDayToggle = (day) => {
    setForm((prev) => {
      const hasDay = prev.recurringDays.includes(day);
      const recurringDays = hasDay
        ? prev.recurringDays.filter((item) => item !== day)
        : [...prev.recurringDays, day];
      return { ...prev, recurringDays };
    });
  };

  const handleBlockChange = (blockId, updates) => {
    setForm((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.map((block) =>
        block.id === blockId ? { ...block, ...updates } : block
      ),
    }));
  };

  const handleAddBlock = () => {
    setForm((prev) => ({
      ...prev,
      timeBlocks: [...prev.timeBlocks, emptyTimeBlock()],
    }));
  };

  const handleRemoveBlock = (blockId) => {
    setForm((prev) => ({
      ...prev,
      timeBlocks: prev.timeBlocks.length > 1
        ? prev.timeBlocks.filter((block) => block.id !== blockId)
        : prev.timeBlocks,
    }));
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Routine Builder
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Design consistent routines to keep your day structured.
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900"
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Routine name
            </label>
            <input
              required
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="e.g. Morning Focus"
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Routine type
            </label>
            <select
              value={form.type}
              onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
            >
              {ROUTINE_TYPES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Recurring days
            </label>
            <div className="flex flex-wrap gap-2">
              {WEEK_DAYS.map((day) => (
                <button
                  type="button"
                  key={day}
                  onClick={() => handleDayToggle(day)}
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                    form.recurringDays.includes(day)
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
              Time blocks
            </h3>
            <button
              type="button"
              onClick={handleAddBlock}
              className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
            >
              <Plus className="h-4 w-4" />
              Add block
            </button>
          </div>
          <div className="space-y-4">
            {form.timeBlocks.map((block) => (
              <div
                key={block.id}
                className="rounded-xl border border-gray-200 p-4 dark:border-gray-800"
                style={{ borderLeftColor: block.color, borderLeftWidth: "4px" }}
              >
                <div className="grid gap-3 md:grid-cols-[repeat(4,minmax(0,1fr))]">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Start
                    </label>
                    <input
                      type="time"
                      value={block.startTime}
                      onChange={(event) =>
                        handleBlockChange(block.id, { startTime: event.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      End
                    </label>
                    <input
                      type="time"
                      value={block.endTime}
                      onChange={(event) =>
                        handleBlockChange(block.id, { endTime: event.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Activity
                    </label>
                    <input
                      value={block.activity}
                      onChange={(event) =>
                        handleBlockChange(block.id, { activity: event.target.value })
                      }
                      placeholder="Describe the focus"
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                      Color
                    </label>
                    <select
                      value={block.color}
                      onChange={(event) =>
                        handleBlockChange(block.id, { color: event.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-950"
                    >
                      {COLOR_OPTIONS.map((color) => (
                        <option key={color} value={color}>
                          {color}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleRemoveBlock(block.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-danger transition hover:text-danger/80"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove block
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-end gap-3">
          {isEditing && (
            <button
              type="button"
              onClick={() => {
                setIsEditing(false);
                setForm(createRoutineState());
              }}
              className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-300"
            >
              Cancel edit
            </button>
          )}
          <button
            type="submit"
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
          >
            {isEditing ? "Save routine" : "Create routine"}
          </button>
        </div>
      </form>

      <div className="space-y-4">
        {orderedRoutines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            No routines yet. Create your first routine above.
          </div>
        ) : (
          orderedRoutines.map((routine) => (
            <article
              key={routine.id}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold capitalize text-gray-900 dark:text-gray-100">
                    {routine.name}
                  </h3>
                  <p className="text-xs uppercase tracking-wide text-gray-400">
                    {routine.type}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-500 dark:text-gray-300">
                    <input
                      type="checkbox"
                      checked={routine.enabled}
                      onChange={() => toggleRoutine(routine.id)}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    Enabled
                  </label>
                  <button
                    type="button"
                    onClick={() => handleEdit(routine)}
                    className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-semibold text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRoutine(routine.id)}
                    className="rounded-lg border border-transparent px-2 py-1 text-xs text-danger transition hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </header>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-gray-500 dark:text-gray-400">
                {routine.recurringDays.map((day) => (
                  <span
                    key={day}
                    className="rounded-full bg-gray-100 px-3 py-1 capitalize dark:bg-gray-800"
                  >
                    {day.slice(0, 3)}
                  </span>
                ))}
              </div>
              <ul className="mt-4 space-y-2">
                {routine.timeBlocks.map((block) => (
                  <li
                    key={block.id}
                    className="flex items-center justify-between rounded-xl border border-gray-100 px-3 py-2 text-sm dark:border-gray-800"
                    style={{ borderLeftColor: block.color, borderLeftWidth: "4px" }}
                  >
                    <div>
                      <p className="font-medium text-gray-800 dark:text-gray-200">
                        {block.activity || "Scheduled activity"}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {block.startTime} - {block.endTime}
                      </p>
                    </div>
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: block.color }}
                    />
                  </li>
                ))}
              </ul>
            </article>
          ))
        )}
      </div>
    </section>
  );
};

export default RoutineBuilder;

