import { useEffect, useRef, useState } from "react";
import { debounce, loadData, saveData } from "../utils/storage";

export const useLocalStorage = (key, initialValue, { sync = true } = {}) => {
  const [value, setValue] = useState(() => {
    const stored = loadData(key);
    if (stored === null || stored === undefined) {
      return typeof initialValue === "function" ? initialValue() : initialValue;
    }
    return stored;
  });

  const firstRun = useRef(true);

  useEffect(() => {
    if (!sync) return undefined;

    const handler = (event) => {
      if (event.storageArea === window.localStorage && event.key === key) {
        try {
          const parsed = JSON.parse(event.newValue);
          setValue(parsed);
        } catch (error) {
          console.warn("Failed to parse synced storage", error);
        }
      }
    };

    window.addEventListener("storage", handler);
    return () => window.removeEventListener("storage", handler);
  }, [key, sync]);

  const persist = useRef(
    debounce((nextValue) => {
      saveData(key, nextValue);
    }, 150)
  );

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    persist.current(value);
  }, [value]);

  return [value, setValue];
};

export default useLocalStorage;

