import { useMemo } from "react";
import { useAppState } from "../../context/AppContext";

const WEEK_DAYS = [
  { key: "monday", label: "Monday" },
  { key: "tuesday", label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday", label: "Thursday" },
  { key: "friday", label: "Friday" },
  { key: "saturday", label: "Saturday" },
  { key: "sunday", label: "Sunday" },
];

const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const TimeTable = () => {
  const { routines } = useAppState();

  const schedule = useMemo(() => {
    const byDay = Object.fromEntries(WEEK_DAYS.map((day) => [day.key, []]));
    routines
      .filter((routine) => routine.enabled)
      .forEach((routine) => {
        routine.timeBlocks.forEach((block) => {
          routine.recurringDays.forEach((day) => {
            if (byDay[day]) {
              byDay[day].push({
                routineId: routine.id,
                routineName: routine.name,
                ...block,
              });
            }
          });
        });
      });

    Object.keys(byDay).forEach((day) => {
      byDay[day].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
    });
    return byDay;
  }, [routines]);

  const totalWeeklyMinutes = useMemo(() => {
    return routines
      .filter((routine) => routine.enabled)
      .reduce((sum, routine) => {
        const routineMinutes = routine.timeBlocks.reduce((total, block) => {
          return total + (toMinutes(block.endTime) - toMinutes(block.startTime));
        }, 0);
        return sum + routineMinutes * routine.recurringDays.length;
      }, 0);
  }, [routines]);

  const dailyAverage = totalWeeklyMinutes / 7;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Weekly Timetable
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Visualize how your routines shape the week.
        </p>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap gap-6">
          <Metric label="Total planned time" value={`${Math.round(totalWeeklyMinutes / 60)} hrs`} />
          <Metric
            label="Average per day"
            value={`${Math.round(dailyAverage / 60)} hrs`}
          />
          <Metric label="Active routines" value={routines.filter((routine) => routine.enabled).length} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {WEEK_DAYS.map((day) => {
          const items = schedule[day.key];
          return (
            <div
              key={day.key}
              className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{day.label}</h3>
              {items.length === 0 ? (
                <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                  No routines planned.
                </p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {items.map((item) => (
                    <li
                      key={`${item.routineId}-${item.id}-${item.startTime}`}
                      className="flex items-center justify-between rounded-xl border border-gray-100 px-4 py-3 text-sm dark:border-gray-800"
                      style={{ borderLeftColor: item.color, borderLeftWidth: "4px" }}
                    >
                      <div>
                        <p className="font-medium text-gray-800 dark:text-gray-100">
                          {item.activity || "Scheduled block"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.startTime} – {item.endTime}
                        </p>
                      </div>
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-300">
                        {item.routineName}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};

const Metric = ({ label, value }) => (
  <div>
    <p className="text-xs uppercase tracking-wide text-gray-500 dark:text-gray-400">{label}</p>
    <p className="mt-1 text-2xl font-semibold text-primary">{value}</p>
  </div>
);

export default TimeTable;

