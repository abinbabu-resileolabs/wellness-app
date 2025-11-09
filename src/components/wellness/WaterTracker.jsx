import { useMemo } from "react";
import { Droplet, Plus, Minus } from "lucide-react";
import { useAppActions, useAppState } from "../../context/AppContext";

const GOAL = 2500;
const STEP = 250;

export const WaterTracker = () => {
  const { wellnessEntries } = useAppState();
  const { addWellnessEntry } = useAppActions();

  const today = new Date().toISOString().slice(0, 10);
  const todayEntry = useMemo(
    () => wellnessEntries.find((entry) => entry.date === today),
    [today, wellnessEntries]
  );
  const waterIntake = todayEntry?.waterIntake ?? 0;

  const updateWater = (amount) => {
    const nextValue = Math.max(0, amount);
    addWellnessEntry({
      ...todayEntry,
      date: today,
      waterIntake: nextValue,
    });
  };

  const progress = Math.min(100, Math.round((waterIntake / GOAL) * 100));

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Water intake</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Aim for {GOAL} ml daily. Quick add with the shortcuts below.
          </p>
        </div>
        <Droplet className="h-8 w-8 text-primary" />
      </div>
      <div className="rounded-xl bg-gray-100 p-4 dark:bg-gray-800">
        <div className="flex items-center justify-between text-sm font-medium text-gray-600 dark:text-gray-300">
          <span>{waterIntake} ml</span>
          <span>{progress}% of goal</span>
        </div>
        <div className="mt-3 h-3 w-full rounded-full bg-gray-200 dark:bg-gray-700">
          <div
            className="h-full rounded-full bg-primary transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateWater(waterIntake - STEP)}
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-danger hover:text-danger dark:border-gray-700 dark:text-gray-300"
        >
          <Minus className="h-4 w-4" />
          -250 ml
        </button>
        {[250, 500, 750].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => updateWater(waterIntake + amount)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:border-primary hover:text-primary dark:border-gray-700 dark:text-gray-300"
          >
            <Plus className="h-4 w-4" />
            +{amount} ml
          </button>
        ))}
        <button
          type="button"
          onClick={() => updateWater(GOAL)}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white transition hover:bg-primary/90"
        >
          Reach goal
        </button>
      </div>
    </section>
  );
};

export default WaterTracker;

