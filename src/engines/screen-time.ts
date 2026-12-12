import { db } from '../database/db';

const todayStr = () => new Date().toISOString().slice(0, 10);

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
