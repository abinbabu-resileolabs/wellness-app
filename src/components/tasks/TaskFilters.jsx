import { useMemo } from "react";

const DEFAULT_CATEGORIES = [
  "Work",
  "Personal",
  "Health",
  "Fitness",
  "Learning",
  "Wellness",
];

const PRIORITY_OPTIONS = [
  { value: "all", label: "All priorities" },
  { value: "high", label: "High" },
  { value: "medium", label: "Medium" },
  { value: "low", label: "Low" },
];

const STATUS_OPTIONS = [
  { value: "all", label: "All tasks" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
];

export const TaskFilters = ({
  tasks,
  value,
  onChange,
}) => {
  const categories = useMemo(() => {
    const existing = new Set(DEFAULT_CATEGORIES);
    tasks.forEach((task) => {
      if (task.category) {
        existing.add(task.category);
      }
    });
    return ["All", ...Array.from(existing)];
  }, [tasks]);

  const handleChange = (key, nextValue) => {
    onChange({
      ...value,
      [key]: nextValue,
    });
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Search
        </label>
        <input
          type="search"
          value={value.search}
          onChange={(event) => handleChange("search", event.target.value)}
          placeholder="Search tasks..."
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Category
        </label>
        <select
          value={value.category}
          onChange={(event) => handleChange("category", event.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-gray-900"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Priority
        </label>
        <select
          value={value.priority}
          onChange={(event) => handleChange("priority", event.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-gray-900"
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Status
        </label>
        <select
          value={value.status}
          onChange={(event) => handleChange("status", event.target.value)}
          className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-primary dark:border-gray-700 dark:bg-gray-900"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TaskFilters;

