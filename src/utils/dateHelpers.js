import {
  addMinutes,
  differenceInMinutes,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isValid,
  parseISO,
  startOfWeek,
} from "date-fns";

export const toISODate = (value = new Date()) => {
  const date = value instanceof Date ? value : new Date(value);
  if (!isValid(date)) return "";
  return format(date, "yyyy-MM-dd");
};

export const toDisplayDate = (value, pattern = "MMM d, yyyy") => {
  const date = parseDate(value);
  if (!date) return "";
  return format(date, pattern);
};

export const parseDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return value;
  const parsed = parseISO(value);
  return isValid(parsed) ? parsed : null;
};

export const combineDateAndTime = (dateValue, time = "00:00") => {
  const date = parseDate(dateValue);
  if (!date) return null;
  const [hours, minutes] = time.split(":").map(Number);
  const combined = new Date(date);
  combined.setHours(hours ?? 0, minutes ?? 0, 0, 0);
  return combined;
};

export const minutesUntil = (target) => {
  const date = parseDate(target);
  if (!date) return null;
  return differenceInMinutes(date, new Date());
};

export const getWeekBoundaries = (reference = new Date()) => ({
  start: startOfWeek(reference, { weekStartsOn: 1 }),
  end: endOfWeek(reference, { weekStartsOn: 1 }),
});

export const isUpcoming = (target, windowMinutes = 60) => {
  const date = parseDate(target);
  if (!date) return false;
  const now = new Date();
  if (isAfter(now, date)) return false;
  return differenceInMinutes(date, now) <= windowMinutes;
};

export const isOverdue = (target) => {
  const date = parseDate(target);
  if (!date) return false;
  return isAfter(new Date(), date);
};

export const getDayLabel = (date) => {
  const parsed = parseDate(date);
  if (!parsed) return "";
  if (isSameDay(parsed, new Date())) return "Today";
  return format(parsed, "EEE, MMM d");
};

export const addMinutesToDate = (date, minutes) => {
  const target = parseDate(date) ?? new Date();
  return addMinutes(target, minutes);
};

export const clampTimeBlock = (startTime, endTime) => {
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  const start = startH * 60 + startM;
  const end = endH * 60 + endM;
  if (end <= start) {
    const adjustedEnd = start + 30;
    return {
      startTime,
      endTime: `${String(Math.floor(adjustedEnd / 60)).padStart(2, "0")}:${String(
        adjustedEnd % 60
      ).padStart(2, "0")}`,
    };
  }
  return { startTime, endTime };
};

export const sortByDate = (items, selector) =>
  [...items].sort((a, b) => {
    const dateA = parseDate(selector(a));
    const dateB = parseDate(selector(b));
    if (!dateA || !dateB) return 0;
    return dateA.getTime() - dateB.getTime();
  });

export const filterByWeek = (items, selector, reference = new Date()) => {
  const { start, end } = getWeekBoundaries(reference);
  return items.filter((item) => {
    const date = parseDate(selector(item));
    if (!date) return false;
    return !isBefore(date, start) && !isAfter(date, end);
  });
};

