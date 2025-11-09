import { Lightbulb } from "lucide-react";
import { useAppState } from "../../context/AppContext";
import { useWellnessSuggestions } from "../../hooks/useWellnessSuggestions";

const toneStyles = {
  info: "border-primary/40 bg-primary/5 text-primary",
  success: "border-success/40 bg-success/5 text-success",
  warning: "border-warning/40 bg-warning/5 text-warning",
  danger: "border-danger/40 bg-danger/5 text-danger",
};

export const WellnessSuggestions = () => {
  const state = useAppState();
  const suggestions = useWellnessSuggestions(state);

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <Lightbulb className="h-6 w-6 text-primary" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Personalized insights
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Tailored recommendations to keep you energized and organized.
          </p>
        </div>
      </div>
      {suggestions.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Great job! Keep logging data to see new suggestions.
        </p>
      ) : (
        <ul className="space-y-3">
          {suggestions.map((suggestion) => (
            <li
              key={suggestion.id}
              className={`rounded-xl border px-4 py-3 text-sm shadow-sm ${
                toneStyles[suggestion.tone] ?? toneStyles.info
              }`}
            >
              <p className="font-semibold">{suggestion.title}</p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                {suggestion.description}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default WellnessSuggestions;

