import { db } from '../database/db';
import { localDayKey } from '../utils/localDate';

// Local midnight, not UTC: the daily screen-time limit must reset when the
// child's day resets (toISOString shifted the day in every non-UTC timezone).
const todayStr = () => localDayKey();

export async function tickLearningSession(childId: string, deltaSeconds: number): Promise<{ elapsedSeconds: number; unlockedOverride: boolean }> {
  const date = todayStr();
  const id = `${childId}_${date}`;
  return db.transaction('rw', db.learningSessions, async () => {
    const existing = await db.learningSessions.get(id);
    const nextElapsed = (existing?.elapsedSeconds ?? 0) + deltaSeconds;
    await db.learningSessions.put({
      id,
      childId,
      date,
      elapsedSeconds: nextElapsed,
      unlockedOverride: existing?.unlockedOverride ?? false,
      updatedAt: Date.now(),
    });
    return {
      elapsedSeconds: nextElapsed,
      unlockedOverride: existing?.unlockedOverride ?? false,
    };
  });
}

export async function overrideScreenTimeForToday(childId: string): Promise<void> {
  const date = todayStr();
  const id = `${childId}_${date}`;
  const existing = await db.learningSessions.get(id);
  await db.learningSessions.put({
    id,
    childId,
    date,
    elapsedSeconds: existing?.elapsedSeconds ?? 0,
    unlockedOverride: true,
    updatedAt: Date.now(),
  });
}
