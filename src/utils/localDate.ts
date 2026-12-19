/**
 * Local calendar-day helpers.
 *
 * Screen time, streaks and reports must follow the child's local midnight, not
 * UTC: `toISOString().slice(0, 10)` shifts the day in every non-UTC timezone.
 */

export const localDayKey = (value: Date | number = Date.now()): string => {
  const date = new Date(value);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
};

/** Shift a YYYY-MM-DD key by whole days, keeping local time (DST safe). */
export const addDays = (key: string, delta: number): string => {
  const [year, month, day] = key.split('-').map(Number);
  return localDayKey(new Date(year, month - 1, day + delta));
};

/**
 * Consecutive active days ending today.
 *
 * A streak only breaks after a day fully passes with no activity: if today is
 * empty but yesterday (or the day before yesterday, while today is still open)
 * has activity, the streak is still standing. Two empty days reset it.
 */
export function computeStreak(activeDays: Set<string> | string[], now = Date.now()): number {
  const days = activeDays instanceof Set ? activeDays : new Set(activeDays);
  const today = localDayKey(now);
  let anchor = -1;
  for (const offset of [0, 1, 2]) {
    if (days.has(addDays(today, -offset))) {
      anchor = offset;
      break;
    }
  }
  if (anchor < 0) return 0;
  let count = 0;
  while (days.has(addDays(today, -(anchor + count)))) count += 1;
  return count;
}

/** Daily goal ring values (minutes are floored, so 59s does not count as a minute). */
export function dailyGoalProgress(
  goalMinutes: number,
  secondsToday: number,
): { minutes: number; goal: number; percent: number; met: boolean } {
  const goal = Math.max(1, goalMinutes);
  const minutes = Math.floor(Math.max(0, secondsToday) / 60);
  return {
    minutes,
    goal,
    percent: Math.min(100, Math.round((minutes / goal) * 100)),
    met: minutes >= goal,
  };
}
