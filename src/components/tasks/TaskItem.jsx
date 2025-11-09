import {
  AlarmClock,
  CheckCircle2,
  Circle,
  Clock8,
  Flag,
  Trash2,
} from "lucide-react";
import { isOverdue, toDisplayDate } from "../../utils/dateHelpers";

const PRIORITY_COLORS = {
  high: "bg-danger/10 text-danger",
  medium: "bg-warning/10 text-warning",
  low: "bg-success/10 text-success",
};

export const TaskItem = ({
  task,
  onToggle,
  onEdit,
  onDelete,
  onAddSubtask,
  onToggleSubtask,
}) => {
  const overdue = task.dueDateTime ? isOverdue(task.dueDateTime) && !task.completed : false;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start gap-4">
        <button
          type="button"
          aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
          onClick={() => onToggle(task)}
          className="mt-1 text-primary transition hover:scale-105"
        >
          {task.completed ? (
            <CheckCircle2 className="h-6 w-6" />
          ) : (
            <Circle className="h-6 w-6" />
          )}
        </button>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-50">
                {task.title}
              </h3>
              {task.category && (
                <p className="text-sm text-gray-500 dark:text-gray-400">{task.category}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAddSubtask(task)}
                className="rounded-md border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
              >
                Add subtask
              </button>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${PRIORITY_COLORS[task.priority]}`}
              >
                <Flag className="h-3 w-3" />
                {task.priority}
              </span>
              <button
                type="button"
                onClick={() => onEdit(task)}
                className="rounded-md border border-gray-200 px-3 py-1 text-xs font-medium text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                className="rounded-md border border-transparent px-2 py-1 text-xs text-danger transition hover:bg-danger/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
          {task.description && (
            <p className="text-sm text-gray-600 dark:text-gray-300">{task.description}</p>
          )}
          <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400">
            {task.dueDateTime && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 ${
                  overdue ? "bg-danger/10 text-danger" : "bg-gray-100 text-gray-600 dark:bg-gray-800"
                }`}
              >
                <Clock8 className="h-4 w-4" />
                {toDisplayDate(task.dueDateTime, "MMM d, yyyy • HH:mm")}
              </span>
            )}
            {task.reminderSettings?.enabled && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-primary">
                <AlarmClock className="h-4 w-4" />
                Reminders {task.reminderSettings.intervals?.length ? `(${task.reminderSettings.intervals.join(", ")} min)` : ""}
              </span>
            )}
          </div>
          {task.subtasks?.length > 0 && (
            <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Subtasks
                </p>
                <button
                  type="button"
                  onClick={() => onAddSubtask(task)}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Add subtask
                </button>
              </div>
              <ul className="mt-2 space-y-2">
                {task.subtasks.map((subtask) => (
                  <li key={subtask.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={subtask.completed}
                      onChange={() => onToggleSubtask(task, subtask)}
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span
                      className={subtask.completed ? "text-gray-400 line-through" : "text-gray-700 dark:text-gray-200"}
                    >
                      {subtask.title}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskItem;

