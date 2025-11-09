import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { useAppActions } from "../../context/AppContext";
import { combineDateAndTime } from "../../utils/dateHelpers";

const PRIORITIES = [
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const CATEGORIES = ["Work", "Personal", "Health", "Fitness", "Learning", "Wellness"];
const REMINDER_OPTIONS = [
  { value: 5, label: "5 minutes before" },
  { value: 15, label: "15 minutes before" },
  { value: 60, label: "1 hour before" },
  { value: 1440, label: "1 day before" },
];

const emptySubtask = () => ({
  id: Math.random().toString(16).slice(2, 9),
  title: "",
  completed: false,
});

export const TaskForm = ({ open, onClose, task }) => {
  const { addTask, updateTask, addSubtask, updateSubtask, removeSubtask } = useAppActions();
  const [form, setForm] = useState(() => createFormState(task));
  const [subtasks, setSubtasks] = useState(() => task?.subtasks ?? []);
  const [newSubtask, setNewSubtask] = useState("");

  useEffect(() => {
    setForm(createFormState(task));
    setSubtasks(task?.subtasks ?? []);
  }, [task]);

  const isEditing = Boolean(task?.id);
  const hasChanges = useMemo(() => {
    if (!isEditing) {
      return true;
    }
    const dueTime = task.dueTime ?? "";
    const sortedFormIntervals = [...form.reminderIntervals].sort((a, b) => a - b);
    const sortedTaskIntervals = [...(task.reminderSettings?.intervals ?? [])].sort(
      (a, b) => a - b
    );
    return (
      form.title !== task.title ||
      form.description !== (task.description ?? "") ||
      form.category !== (task.category ?? "") ||
      form.priority !== (task.priority ?? "medium") ||
      form.dueDate !== (task.dueDate ?? "") ||
      form.dueTime !== dueTime ||
      form.reminderEnabled !== Boolean(task.reminderSettings?.enabled) ||
      sortedFormIntervals.join(",") !== sortedTaskIntervals.join(",") ||
      JSON.stringify(subtasks) !== JSON.stringify(task.subtasks ?? [])
    );
  }, [form, isEditing, subtasks, task]);

  if (!open) {
    return null;
  }

  const handleChange = (field, value) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleReminderToggle = (interval) => {
    setForm((prev) => {
      const intervals = prev.reminderIntervals.includes(interval)
        ? prev.reminderIntervals.filter((item) => item !== interval)
        : [...prev.reminderIntervals, interval];
      return { ...prev, reminderIntervals: intervals, reminderEnabled: intervals.length > 0 };
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      priority: form.priority,
      dueDate: form.dueDate || null,
      dueTime: form.dueTime || null,
      reminderSettings: {
        enabled: form.reminderEnabled && form.reminderIntervals.length > 0,
        intervals: form.reminderEnabled ? form.reminderIntervals : [],
      },
    };

    if (isEditing) {
      updateTask(task.id, {
        ...payload,
        subtasks,
      });
    } else {
      addTask({
        ...payload,
        subtasks,
      });
    }
    onClose();
  };

  const handleAddSubtask = () => {
    if (!newSubtask.trim()) return;
    const subtask = { ...emptySubtask(), title: newSubtask.trim() };
    setSubtasks((prev) => [...prev, subtask]);
    if (isEditing) {
      addSubtask(task.id, subtask);
    }
    setNewSubtask("");
  };

  const handleSubtaskChange = (subtaskId, updates) => {
    setSubtasks((prev) =>
      prev.map((item) => (item.id === subtaskId ? { ...item, ...updates } : item))
    );
    if (isEditing) {
      updateSubtask(task.id, subtaskId, updates);
    }
  };

  const handleRemoveSubtask = (subtaskId) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== subtaskId));
    if (isEditing) {
      removeSubtask(task.id, subtaskId);
    }
  };

  const dueDateTime =
    form.dueDate && form.dueTime
      ? combineDateAndTime(form.dueDate, form.dueTime)?.toISOString()
      : null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-gray-900/40 px-4 py-6 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="flex h-full max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl dark:bg-gray-950"
      >
        <header className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              {isEditing ? "Edit Task" : "Create Task"}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {isEditing ? "Update task details and reminders." : "Plan your next task."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        </header>
        <div className="mobile-modal-content flex-1 overflow-y-auto px-6 py-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Title
              </label>
              <input
                required
                value={form.title}
                onChange={(event) => handleChange("title", event.target.value)}
                placeholder="Task name"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={(event) => handleChange("description", event.target.value)}
                placeholder="What do you need to accomplish?"
                rows={3}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Category
              </label>
              <input
                list="task-categories"
                value={form.category}
                onChange={(event) => handleChange("category", event.target.value)}
                placeholder="Select or type"
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
              <datalist id="task-categories">
                {CATEGORIES.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(event) => handleChange("priority", event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              >
                {PRIORITIES.map((priority) => (
                  <option key={priority.value} value={priority.value}>
                    {priority.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Due date
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(event) => handleChange("dueDate", event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Due time
              </label>
              <input
                type="time"
                value={form.dueTime}
                onChange={(event) => handleChange("dueTime", event.target.value)}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Reminders
              </label>
              <div className="flex flex-wrap gap-2">
                {REMINDER_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs ${
                      form.reminderIntervals.includes(option.value)
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-gray-200 text-gray-500 dark:border-gray-700 dark:text-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      className="h-4 w-4"
                      checked={form.reminderIntervals.includes(option.value)}
                      onChange={() => handleReminderToggle(option.value)}
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                Subtasks
              </h3>
            </div>
            <div className="flex gap-2">
              <input
                value={newSubtask}
                onChange={(event) => setNewSubtask(event.target.value)}
                placeholder="Add a subtask"
                className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/40 dark:border-gray-700 dark:bg-gray-900"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
              >
                Add
              </button>
            </div>
            {subtasks.length > 0 && (
              <ul className="space-y-2">
                {subtasks.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-lg border border-gray-200 px-3 py-2 dark:border-gray-800"
                  >
                    <input
                      type="checkbox"
                      checked={item.completed}
                      onChange={(event) =>
                        handleSubtaskChange(item.id, { completed: event.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <input
                      value={item.title}
                      onChange={(event) =>
                        handleSubtaskChange(item.id, { title: event.target.value })
                      }
                      className="flex-1 bg-transparent text-sm text-gray-700 outline-none dark:text-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(item.id)}
                      className="text-xs text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="sticky bottom-0 left-0 right-0 flex flex-col gap-3 border-t border-gray-200 bg-white/95 px-6 py-4 modal-pb-safe backdrop-blur md:flex-row md:items-center md:justify-between md:gap-2 dark:border-gray-800 dark:bg-gray-950/95 mb-tab-safe md:mb-0">
          <div className="text-xs text-gray-400 md:mr-auto">
            {dueDateTime ? `Due ${new Date(dueDateTime).toLocaleString()}` : "No due date"}
          </div>
          <div className="flex flex-col gap-2 md:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 md:w-auto"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!form.title.trim() || !hasChanges}
              className="w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/40 md:w-auto"
            >
              {isEditing ? "Save changes" : "Create task"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

const createFormState = (task) => ({
  title: task?.title ?? "",
  description: task?.description ?? "",
  category: task?.category ?? CATEGORIES[1],
  priority: task?.priority ?? "medium",
  dueDate: task?.dueDate ?? "",
  dueTime: task?.dueTime ?? "",
  reminderEnabled: Boolean(task?.reminderSettings?.enabled),
  reminderIntervals: task?.reminderSettings?.intervals ?? [],
});

export default TaskForm;

