import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { TaskFilters } from "./TaskFilters";
import { TaskItem } from "./TaskItem";
import { TaskForm } from "./TaskForm";
import { useAppActions, useAppState } from "../../context/AppContext";
import { isOverdue } from "../../utils/dateHelpers";

const defaultFilters = {
  category: "All",
  priority: "all",
  status: "all",
  search: "",
};

export const TaskList = () => {
  const { tasks } = useAppState();
  const {
    toggleTask,
    deleteTask,
    updateSubtask,
  } = useAppActions();

  const [filters, setFilters] = useState(defaultFilters);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const overdue = tasks.filter(
      (task) => task.dueDateTime && isOverdue(task.dueDateTime) && !task.completed
    ).length;
    return { total, completed, overdue };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (
        filters.category !== "All" &&
        task.category !== filters.category
      ) {
        return false;
      }
      if (
        filters.priority !== "all" &&
        task.priority !== filters.priority
      ) {
        return false;
      }
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        if (
          !task.title.toLowerCase().includes(searchTerm) &&
          !task.description?.toLowerCase().includes(searchTerm)
        ) {
          return false;
        }
      }
      if (filters.status === "completed" && !task.completed) return false;
      if (filters.status === "pending" && task.completed) return false;
      if (filters.status === "overdue") {
        return Boolean(task.dueDateTime && isOverdue(task.dueDateTime) && !task.completed);
      }
      return true;
    });
  }, [tasks, filters]);

  const handleCreateTask = () => {
    setEditingTask(null);
    setIsFormOpen(true);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Tasks</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Stay on top of what matters with priorities and reminders.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateTask}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary/90 sm:w-auto"
        >
          <Plus className="h-4 w-4" />
          New task
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900 sm:grid-cols-3">
        <StatCard label="Total tasks" value={stats.total} />
        <StatCard label="Completed" value={stats.completed} tone="success" />
        <StatCard label="Overdue" value={stats.overdue} tone="danger" />
      </div>

      <TaskFilters tasks={tasks} value={filters} onChange={setFilters} />

      <div className="space-y-4">
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-6 text-center text-sm text-gray-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400">
            No tasks found. Adjust filters or create a new task to get started.
          </div>
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onToggle={(item) => toggleTask(item.id)}
              onEdit={handleEditTask}
              onDelete={(item) => deleteTask(item.id)}
              onAddSubtask={handleEditTask}
              onToggleSubtask={(taskItem, subtask) =>
                updateSubtask(taskItem.id, subtask.id, {
                  completed: !subtask.completed,
                })
              }
            />
          ))
        )}
      </div>

      <TaskForm
        open={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        task={editingTask}
      />
    </section>
  );
};

const StatCard = ({ label, value, tone }) => {
  const toneStyles =
    tone === "success"
      ? "bg-success/10 text-success"
      : tone === "danger"
      ? "bg-danger/10 text-danger"
      : "bg-primary/10 text-primary";

  return (
    <div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
      <p className={`mt-2 text-2xl font-semibold ${toneStyles}`}>{value}</p>
    </div>
  );
};

export default TaskList;

