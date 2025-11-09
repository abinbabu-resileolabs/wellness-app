const APP_STORAGE_KEY = "wellness-todo-app";
const APP_STORAGE_VERSION = 1;

const isBrowser = () => typeof window !== "undefined";

const getStorage = () => {
  if (!isBrowser()) {
    return null;
  }
  try {
    return window.localStorage;
  } catch (error) {
    console.error("Accessing localStorage failed", error);
    return null;
  }
};

export const getDefaultAppData = () => ({
  tasks: [],
  routines: [],
  wellnessEntries: [],
  habits: [],
  notifications: {
    permission: "default",
    reminders: {
      waterIntervalMinutes: 120,
      breakIntervalMinutes: 90,
      summaryTime: "20:00",
    },
  },
  preferences: {
    theme: "system",
    defaultTaskCategory: "Personal",
    dataVersion: APP_STORAGE_VERSION,
  },
});

export const saveData = (key, data) => {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Failed to save key ${key}`, error);
  }
};

export const loadData = (key, defaultValue = null) => {
  const storage = getStorage();
  if (!storage) return defaultValue;
  try {
    const stored = storage.getItem(key);
    if (!stored) return defaultValue;
    return JSON.parse(stored);
  } catch (error) {
    console.error(`Failed to load key ${key}`, error);
    return defaultValue;
  }
};

export const clearData = (key) => {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(key);
  } catch (error) {
    console.error(`Failed to clear key ${key}`, error);
  }
};

export const loadAppData = () => {
  const stored = loadData(APP_STORAGE_KEY);
  if (!stored || typeof stored !== "object") {
    return getDefaultAppData();
  }
  const { version, data } = stored;
  if (version !== APP_STORAGE_VERSION) {
    return migrateData(version, data);
  }
  return {
    ...getDefaultAppData(),
    ...data,
  };
};

export const saveAppData = (data) => {
  const payload = {
    version: APP_STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    data,
  };
  saveData(APP_STORAGE_KEY, payload);
};

export const clearAppData = () => clearData(APP_STORAGE_KEY);

const migrateData = (version, data) => {
  // Placeholder for future migrations.
  // Currently just merges with defaults.
  console.info(`Migrating data from version ${version} to ${APP_STORAGE_VERSION}`);
  return {
    ...getDefaultAppData(),
    ...data,
  };
};

export const exportData = () => {
  const data = loadAppData();
  return {
    version: APP_STORAGE_VERSION,
    exportedAt: new Date().toISOString(),
    data,
  };
};

export const importData = async (input) => {
  try {
    const text =
      typeof input === "string"
        ? input
        : typeof input?.text === "function"
        ? await input.text()
        : null;

    const parsed = text ? JSON.parse(text) : input;
    if (!parsed || typeof parsed !== "object") {
      throw new Error("Invalid import format");
    }
    const { version, data } = parsed;
    if (!data || typeof data !== "object") {
      throw new Error("Missing data payload");
    }

    const migrated = migrateData(version, data);
    validateAppData(migrated);
    saveAppData(migrated);
    return migrated;
  } catch (error) {
    console.error("Import failed", error);
    throw error;
  }
};

const validateAppData = (data) => {
  if (!Array.isArray(data.tasks) || !Array.isArray(data.routines)) {
    throw new Error("Corrupted data arrays");
  }
  return true;
};

export const debounce = (fn, wait = 250) => {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn(...args), wait);
  };
};

export { APP_STORAGE_KEY, APP_STORAGE_VERSION };

