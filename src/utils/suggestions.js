import { differenceInMinutes } from "date-fns";
import { filterByWeek, parseDate } from "./dateHelpers";

const MAX_SUGGESTIONS = 6;

const createSuggestion = (title, description, tone = "info") => ({
  id: `${tone}-${title}-${Math.random().toString(16).slice(2, 7)}`,
  title,
  description,
  tone,
});

export const buildSuggestions = ({ tasks, routines, wellnessEntries, habits }) => {
  const suggestions = [];

  const todayEntries = wellnessEntries.filter(
    (entry) => entry.date === new Date().toISOString().slice(0, 10)
  );

  if (todayEntries.length > 0) {
    const { waterIntake = 0, sleepHours = 0, exerciseMinutes = 0 } = todayEntries.slice(-1)[0];
    if (waterIntake < 2000) {
      suggestions.push(
        createSuggestion(
          "Hydration reminder",
          `You're at ${waterIntake} ml today. Aim for at least 2000 ml.`,
          "success"
        )
      );
    }
    if (sleepHours < 7) {
      suggestions.push(
        createSuggestion(
          "Optimize your sleep",
          `You slept ${sleepHours} hours yesterday. Plan for an earlier bedtime tonight.`,
          "warning"
        )
      );
    }
    if (exerciseMinutes < 30) {
      suggestions.push(
        createSuggestion(
          "Move your body",
          `Only ${exerciseMinutes} minutes of activity logged. Schedule a quick workout.`,
          "info"
        )
      );
    }
  } else {
    suggestions.push(
      createSuggestion(
        "Log your wellness",
        "No wellness data today. Record your mood, water, sleep, and exercise to keep insights accurate.",
        "info"
      )
    );
  }

  const pendingTasks = tasks.filter((task) => !task.completed);
  const overdueTasks = pendingTasks.filter((task) => {
    const dueDateTime = parseDate(task.dueDateTime);
    return dueDateTime && dueDateTime < new Date();
  });

  if (overdueTasks.length > 0) {
    suggestions.push(
      createSuggestion(
        "Catch up on overdue work",
        `${overdueTasks.length} task(s) are overdue. Review priorities to get back on track.`,
        "danger"
      )
    );
  } else if (pendingTasks.length > 0) {
    const nextTask = pendingTasks
      .filter((task) => parseDate(task.dueDateTime))
      .sort((a, b) => parseDate(a.dueDateTime) - parseDate(b.dueDateTime))[0];
    if (nextTask) {
      const minutes = differenceInMinutes(parseDate(nextTask.dueDateTime), new Date());
      if (minutes <= 120) {
        suggestions.push(
          createSuggestion(
            "Upcoming task",
            `“${nextTask.title}” is due in ${minutes} minutes. Block time to finish it.`,
            "warning"
          )
        );
      }
    }
  }

  const weekRoutines = filterByWeek(routines, (routine) => routine.createdAt ?? new Date());
  if (weekRoutines.length === 0) {
    suggestions.push(
      createSuggestion(
        "Plan your week",
        "Set up routines for the week to stay consistent with habits.",
        "info"
      )
    );
  }

  const lowStreakHabit = habits.find((habit) => habit.streak < 3);
  if (lowStreakHabit) {
    suggestions.push(
      createSuggestion(
        "Habit consistency",
        `Keep working on “${lowStreakHabit.name}”. You're ${lowStreakHabit.streak} day(s) into your streak.`,
        "success"
      )
    );
  }

  return suggestions.slice(0, MAX_SUGGESTIONS);
};

