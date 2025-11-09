import { useMemo } from "react";
import { Frown, Meh, Smile, Laugh, Angry } from "lucide-react";
import { useAppActions, useAppState } from "../../context/AppContext";

const MOODS = [
  { value: 1, label: "Stressed", icon: Angry, color: "text-danger" },
  { value: 2, label: "Low", icon: Frown, color: "text-warning" },
  { value: 3, label: "Neutral", icon: Meh, color: "text-gray-500" },
  { value: 4, label: "Positive", icon: Smile, color: "text-success" },
  { value: 5, label: "Energized", icon: Laugh, color: "text-primary" },
];

export const MoodTracker = () => {
  const { wellnessEntries } = useAppState();
  const { addWellnessEntry } = useAppActions();

  const today = new Date().toISOString().slice(0, 10);
  const todayEntry = useMemo(
    () => wellnessEntries.find((entry) => entry.date === today),
    [today, wellnessEntries]
  );

  const handleMoodSelect = (mood) => {
    addWellnessEntry({
      ...todayEntry,
      date: today,
      mood,
    });
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Mood tracker
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            How are you feeling today? Log your mood to uncover patterns.
          </p>
        </div>
        {todayEntry?.mood && (
          <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            Logged
          </div>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-5">
        {MOODS.map((mood) => {
          const Icon = mood.icon;
          const isSelected = todayEntry?.mood === mood.value;
          return (
            <button
              key={mood.value}
              type="button"
              onClick={() => handleMoodSelect(mood.value)}
              className={`flex flex-col items-center gap-2 rounded-2xl border px-3 py-4 text-center transition ${
                isSelected
                  ? "border-primary bg-primary/10 text-primary"
                  : "border-gray-200 text-gray-500 hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
              }`}
            >
              <Icon className={`h-6 w-6 ${isSelected ? "text-primary" : mood.color}`} />
              <span className="text-xs font-semibold">{mood.label}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default MoodTracker;

