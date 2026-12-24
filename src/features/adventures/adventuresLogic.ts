// Adventure progression: locked stages, stars, certificates — pure logic
// (unit-tested) + per-child localStorage persistence (same pattern as lessons).
import type { AgeBand } from '../bobby-character/bobbyLines';
import { ageBandFor } from '../bobby-character/bobbyLines';
import type { AgeGroup } from '../../types/models';

export interface StageCompletion {
  score: number; // 0-100
  stars: number; // 1-3
  pointsAwarded: number;
  completedAt: number;
}

export type AdventureProgress = Record<string, StageCompletion>; // stageId -> completion

export function starsForScore(score: number): number {
  if (score >= 90) return 3;
  if (score >= 60) return 2;
  return 1;
}

/** Stage i unlocks only when every previous stage is completed. */
export function isStageUnlocked(stageIds: string[], index: number, progress: AdventureProgress): boolean {
  if (index <= 0) return true;
  return stageIds.slice(0, index).every((id) => Boolean(progress[id]));
}

export function adventureDone(stageIds: string[], progress: AdventureProgress): boolean {
  return stageIds.length > 0 && stageIds.every((id) => Boolean(progress[id]));
}

export function adventureStars(stageIds: string[], progress: AdventureProgress): number {
  return stageIds.reduce((sum, id) => sum + (progress[id]?.stars ?? 0), 0);
}

export function totalStars(progress: AdventureProgress): number {
  return Object.values(progress).reduce((sum, c) => sum + c.stars, 0);
}

export function completedStageCount(progress: AdventureProgress): number {
  return Object.keys(progress).length;
}

/** Certificates = fully completed adventures (real achievements only). */
export function earnedCertificates<T extends { id: string; stages: { id: string }[] }>(
  adventures: T[],
  progress: AdventureProgress,
): T[] {
  return adventures.filter((a) => adventureDone(a.stages.map((s) => s.id), progress));
}

export function isRecommended(bands: AgeBand[], ageGroup: AgeGroup | undefined): boolean {
  return bands.includes(ageBandFor(ageGroup));
}

const key = (childId: string) => `bobby.adventures.${childId}`;

export function loadAdventureProgress(childId: string | undefined): AdventureProgress {
  if (!childId) return {};
  try {
    const raw = localStorage.getItem(key(childId));
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as AdventureProgress) : {};
  } catch {
    return {};
  }
}

export function saveStageCompletion(
  childId: string,
  stageId: string,
  completion: StageCompletion,
): AdventureProgress {
  const all = loadAdventureProgress(childId);
  const prev = all[stageId];
  all[stageId] = {
    score: Math.max(prev?.score ?? 0, completion.score),
    stars: Math.max(prev?.stars ?? 0, completion.stars),
    pointsAwarded: (prev?.pointsAwarded ?? 0) + completion.pointsAwarded,
    completedAt: completion.completedAt,
  };
  try {
    localStorage.setItem(key(childId), JSON.stringify(all));
  } catch {
    /* private mode */
  }
  return all;
}
