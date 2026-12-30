import type { LevelId } from './types';

export interface LevelProgressRecord {
  bestScore: number;
  stars: 0 | 1 | 2 | 3;
}

export type SaveProgressMap = Partial<Record<LevelId, LevelProgressRecord>>;

const STORAGE_KEY = 'kitchen-assassin-progress-v1';

export function loadProgress(): SaveProgressMap {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {};
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as SaveProgressMap;
  } catch {
    return {};
  }
}

export function saveLevelResult(
  levelId: LevelId,
  score: number,
  stars: 0 | 1 | 2 | 3,
): SaveProgressMap {
  const progress = loadProgress();
  const prev = progress[levelId];
  const next: SaveProgressMap = {
    ...progress,
    [levelId]: {
      bestScore: Math.max(prev?.bestScore ?? 0, score),
      stars: Math.max(prev?.stars ?? 0, stars) as 0 | 1 | 2 | 3,
    },
  };
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota / private mode failures
    }
  }
  return next;
}

export function countTotalStars(progress: SaveProgressMap): number {
  return Object.values(progress).reduce((sum, entry) => sum + (entry?.stars ?? 0), 0);
}
