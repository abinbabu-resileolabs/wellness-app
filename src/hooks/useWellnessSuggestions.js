import { useEffect, useState } from "react";
import { buildSuggestions } from "../utils/suggestions";

const EMPTY_DEPENDENCIES = {
  tasks: [],
  routines: [],
  wellnessEntries: [],
  habits: [],
};

export const useWellnessSuggestions = (dependencies = EMPTY_DEPENDENCIES) => {
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    setSuggestions(
      buildSuggestions({
        tasks: dependencies.tasks ?? [],
        routines: dependencies.routines ?? [],
        wellnessEntries: dependencies.wellnessEntries ?? [],
        habits: dependencies.habits ?? [],
      })
    );
  }, [
    dependencies.tasks,
    dependencies.routines,
    dependencies.wellnessEntries,
    dependencies.habits,
  ]);

  return suggestions;
};

export default useWellnessSuggestions;

