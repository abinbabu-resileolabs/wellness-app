import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import {
  getDefaultAppData,
  loadAppData,
  saveAppData,
} from "../utils/storage";
import { combineDateAndTime } from "../utils/dateHelpers";

const AppStateContext = createContext(null);
const AppActionsContext = createContext(null);

const generateId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).slice(2, 10);
};

const withDueDateTime = (task) => {
  if (!task.dueDate) return { ...task, dueDateTime: null };
  const due = combineDateAndTime(task.dueDate, task.dueTime ?? "00:00");
  return {
    ...task,
    dueDateTime: due ? due.toISOString() : null,
  };
};

const actionTypes = {
  HYDRATE: "HYDRATE",
  RESET: "RESET",
  ADD_TASK: "ADD_TASK",
  UPDATE_TASK: "UPDATE_TASK",
  DELETE_TASK: "DELETE_TASK",
  TOGGLE_TASK: "TOGGLE_TASK",
  ADD_SUBTASK: "ADD_SUBTASK",
  UPDATE_SUBTASK: "UPDATE_SUBTASK",
  REMOVE_SUBTASK: "REMOVE_SUBTASK",
  ADD_ROUTINE: "ADD_ROUTINE",
  UPDATE_ROUTINE: "UPDATE_ROUTINE",
  DELETE_ROUTINE: "DELETE_ROUTINE",
  TOGGLE_ROUTINE: "TOGGLE_ROUTINE",
  ADD_WELLNESS_ENTRY: "ADD_WELLNESS_ENTRY",
  UPDATE_WELLNESS_ENTRY: "UPDATE_WELLNESS_ENTRY",
  ADD_HABIT: "ADD_HABIT",
  UPDATE_HABIT: "UPDATE_HABIT",
  DELETE_HABIT: "DELETE_HABIT",
  RECORD_HABIT_COMPLETION: "RECORD_HABIT_COMPLETION",
  UPDATE_PREFERENCES: "UPDATE_PREFERENCES",
  UPDATE_NOTIFICATIONS: "UPDATE_NOTIFICATIONS",
};

const reducer = (state, action) => {
  switch (action.type) {
    case actionTypes.HYDRATE:
      return {
        ...state,
        ...action.payload,
      };
    case actionTypes.RESET:
      return getDefaultAppData();
    case actionTypes.ADD_TASK: {
      const task = withDueDateTime({
        id: generateId(),
        title: "",
        description: "",
        category: state.preferences.defaultTaskCategory,
        priority: "medium",
        dueDate: null,
        dueTime: null,
        completed: false,
        subtasks: [],
        createdAt: new Date().toISOString(),
        reminderSettings: {
          enabled: false,
          intervals: [],
        },
        ...action.payload,
      });
      return {
        ...state,
        tasks: [task, ...state.tasks],
      };
    }
    case actionTypes.UPDATE_TASK: {
      const { id, updates } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === id
            ? withDueDateTime({
                ...task,
                ...updates,
              })
            : task
        ),
      };
    }
    case actionTypes.DELETE_TASK: {
      return {
        ...state,
        tasks: state.tasks.filter((task) => task.id !== action.payload),
      };
    }
    case actionTypes.TOGGLE_TASK: {
      const { id, completed } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === id
            ? {
                ...task,
                completed: completed ?? !task.completed,
                completedAt:
                  completed ?? !task.completed ? new Date().toISOString() : null,
              }
            : task
        ),
      };
    }
    case actionTypes.ADD_SUBTASK: {
      const { taskId, subtask } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: [
                  ...task.subtasks,
                  {
                    id: subtask?.id ?? generateId(),
                    title: "",
                    completed: false,
                    ...subtask,
                  },
                ],
              }
            : task
        ),
      };
    }
    case actionTypes.UPDATE_SUBTASK: {
      const { taskId, subtaskId, updates } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.map((item) =>
                  item.id === subtaskId ? { ...item, ...updates } : item
                ),
              }
            : task
        ),
      };
    }
    case actionTypes.REMOVE_SUBTASK: {
      const { taskId, subtaskId } = action.payload;
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                subtasks: task.subtasks.filter((item) => item.id !== subtaskId),
              }
            : task
        ),
      };
    }
    case actionTypes.ADD_ROUTINE: {
      const routine = {
        id: generateId(),
        name: "",
        type: "morning",
        timeBlocks: [],
        recurringDays: [],
        enabled: true,
        createdAt: new Date().toISOString(),
        ...action.payload,
      };
      return {
        ...state,
        routines: [...state.routines, routine],
      };
    }
    case actionTypes.UPDATE_ROUTINE: {
      const { id, updates } = action.payload;
      return {
        ...state,
        routines: state.routines.map((routine) =>
          routine.id === id ? { ...routine, ...updates } : routine
        ),
      };
    }
    case actionTypes.DELETE_ROUTINE: {
      return {
        ...state,
        routines: state.routines.filter((routine) => routine.id !== action.payload),
      };
    }
    case actionTypes.TOGGLE_ROUTINE: {
      return {
        ...state,
        routines: state.routines.map((routine) =>
          routine.id === action.payload
            ? { ...routine, enabled: !routine.enabled }
            : routine
        ),
      };
    }
    case actionTypes.ADD_WELLNESS_ENTRY: {
      const entry = {
        date: new Date().toISOString().slice(0, 10),
        mood: 3,
        waterIntake: 0,
        sleepHours: 0,
        exerciseMinutes: 0,
        notes: "",
        ...action.payload,
      };
      const existingIndex = state.wellnessEntries.findIndex(
        (item) => item.date === entry.date
      );
      if (existingIndex >= 0) {
        const updated = [...state.wellnessEntries];
        updated[existingIndex] = entry;
        return {
          ...state,
          wellnessEntries: updated,
        };
      }
      return {
        ...state,
        wellnessEntries: [...state.wellnessEntries, entry],
      };
    }
    case actionTypes.UPDATE_WELLNESS_ENTRY: {
      const { date, updates } = action.payload;
      const updated = state.wellnessEntries.map((entry) =>
        entry.date === date ? { ...entry, ...updates } : entry
      );
      return {
        ...state,
        wellnessEntries: updated,
      };
    }
    case actionTypes.ADD_HABIT: {
      const habit = {
        id: generateId(),
        name: "",
        frequency: "daily",
        targetDays: [],
        streak: 0,
        completedDates: [],
        reminder: {
          time: "09:00",
          enabled: false,
        },
        ...action.payload,
      };
      return {
        ...state,
        habits: [...state.habits, habit],
      };
    }
    case actionTypes.UPDATE_HABIT: {
      const { id, updates } = action.payload;
      return {
        ...state,
        habits: state.habits.map((habit) =>
          habit.id === id ? { ...habit, ...updates } : habit
        ),
      };
    }
    case actionTypes.DELETE_HABIT: {
      return {
        ...state,
        habits: state.habits.filter((habit) => habit.id !== action.payload),
      };
    }
    case actionTypes.RECORD_HABIT_COMPLETION: {
      const { id, date } = action.payload;
      return {
        ...state,
        habits: state.habits.map((habit) => {
          if (habit.id !== id) return habit;
          const completedDates = habit.completedDates.includes(date)
            ? habit.completedDates.filter((item) => item !== date)
            : [...habit.completedDates, date];
          return {
            ...habit,
            completedDates,
            streak: calculateStreak(completedDates),
          };
        }),
      };
    }
    case actionTypes.UPDATE_PREFERENCES: {
      return {
        ...state,
        preferences: {
          ...state.preferences,
          ...action.payload,
        },
      };
    }
    case actionTypes.UPDATE_NOTIFICATIONS: {
      return {
        ...state,
        notifications: {
          ...state.notifications,
          ...action.payload,
        },
      };
    }
    default:
      return state;
  }
};

const calculateStreak = (dates) => {
  const sorted = [...dates].sort((a, b) => (a < b ? 1 : -1));
  if (sorted.length === 0) return 0;
  let streak = 0;
  const today = new Date().toISOString().slice(0, 10);
  let cursor = today;
  sorted.forEach((date) => {
    if (date === cursor) {
      streak += 1;
      const previous = new Date(cursor);
      previous.setDate(previous.getDate() - 1);
      cursor = previous.toISOString().slice(0, 10);
    }
  });
  return streak;
};

export const AppProvider = ({ children }) => {
  const initialState = useRef(loadAppData());
  const [state, dispatch] = useReducer(reducer, initialState.current);

  useEffect(() => {
    saveAppData(state);
  }, [state]);

  const actions = useMemo(
    () => ({
      hydrate: (payload) => dispatch({ type: actionTypes.HYDRATE, payload }),
      reset: () => dispatch({ type: actionTypes.RESET }),
      addTask: (payload) => dispatch({ type: actionTypes.ADD_TASK, payload }),
      updateTask: (id, updates) =>
        dispatch({ type: actionTypes.UPDATE_TASK, payload: { id, updates } }),
      deleteTask: (id) =>
        dispatch({ type: actionTypes.DELETE_TASK, payload: id }),
      toggleTask: (id, completed) =>
        dispatch({
          type: actionTypes.TOGGLE_TASK,
          payload: { id, completed },
        }),
      addSubtask: (taskId, subtask) =>
        dispatch({
          type: actionTypes.ADD_SUBTASK,
          payload: { taskId, subtask },
        }),
      updateSubtask: (taskId, subtaskId, updates) =>
        dispatch({
          type: actionTypes.UPDATE_SUBTASK,
          payload: { taskId, subtaskId, updates },
        }),
      removeSubtask: (taskId, subtaskId) =>
        dispatch({
          type: actionTypes.REMOVE_SUBTASK,
          payload: { taskId, subtaskId },
        }),
      addRoutine: (payload) =>
        dispatch({ type: actionTypes.ADD_ROUTINE, payload }),
      updateRoutine: (id, updates) =>
        dispatch({ type: actionTypes.UPDATE_ROUTINE, payload: { id, updates } }),
      deleteRoutine: (id) =>
        dispatch({ type: actionTypes.DELETE_ROUTINE, payload: id }),
      toggleRoutine: (id) =>
        dispatch({ type: actionTypes.TOGGLE_ROUTINE, payload: id }),
      addWellnessEntry: (payload) =>
        dispatch({ type: actionTypes.ADD_WELLNESS_ENTRY, payload }),
      updateWellnessEntry: (date, updates) =>
        dispatch({
          type: actionTypes.UPDATE_WELLNESS_ENTRY,
          payload: { date, updates },
        }),
      addHabit: (payload) =>
        dispatch({ type: actionTypes.ADD_HABIT, payload }),
      updateHabit: (id, updates) =>
        dispatch({ type: actionTypes.UPDATE_HABIT, payload: { id, updates } }),
      deleteHabit: (id) =>
        dispatch({ type: actionTypes.DELETE_HABIT, payload: id }),
      recordHabitCompletion: (id, date) =>
        dispatch({
          type: actionTypes.RECORD_HABIT_COMPLETION,
          payload: { id, date },
        }),
      updatePreferences: (payload) =>
        dispatch({ type: actionTypes.UPDATE_PREFERENCES, payload }),
      updateNotificationPreferences: (payload) =>
        dispatch({ type: actionTypes.UPDATE_NOTIFICATIONS, payload }),
    }),
    []
  );

  return (
    <AppStateContext.Provider value={state}>
      <AppActionsContext.Provider value={actions}>
        {children}
      </AppActionsContext.Provider>
    </AppStateContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppProvider");
  }
  return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppActions = () => {
  const context = useContext(AppActionsContext);
  if (!context) {
    throw new Error("useAppActions must be used within AppProvider");
  }
  return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAppContext = () => [useAppState(), useAppActions()];

