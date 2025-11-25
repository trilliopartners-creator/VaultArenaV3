import type { GlobalState } from "../models";

export interface LevelThreshold {
  level: number;
  minVT: number;
  maxVT: number;
  badgeKey: string;
  badgeId: string;
}

export const LEVEL_THRESHOLDS: LevelThreshold[] = [
  { level: 1, minVT: 0, maxVT: 50, badgeKey: "LVL_1", badgeId: "badge-def-lvl1" },
  { level: 2, minVT: 51, maxVT: 150, badgeKey: "LVL_2", badgeId: "badge-def-lvl2" },
  { level: 3, minVT: 151, maxVT: 300, badgeKey: "LVL_3", badgeId: "badge-def-lvl3" },
  { level: 4, minVT: 301, maxVT: 500, badgeKey: "LVL_4", badgeId: "badge-def-lvl4" },
  { level: 5, minVT: 501, maxVT: 750, badgeKey: "LVL_5", badgeId: "badge-def-lvl5" },
  { level: 6, minVT: 751, maxVT: 1000, badgeKey: "LVL_6", badgeId: "badge-def-lvl6" },
  { level: 7, minVT: 1001, maxVT: 1500, badgeKey: "LVL_7", badgeId: "badge-def-lvl7" },
  { level: 8, minVT: 1501, maxVT: 2500, badgeKey: "LVL_8", badgeId: "badge-def-lvl8" },
  { level: 9, minVT: 2501, maxVT: 5000, badgeKey: "LVL_9", badgeId: "badge-def-lvl9" },
  { level: 10, minVT: 5001, maxVT: Infinity, badgeKey: "LVL_10", badgeId: "badge-def-lvl10" },
];

export function calculateUserLevel(vtPoints: number): number {
  for (const threshold of LEVEL_THRESHOLDS) {
    if (vtPoints >= threshold.minVT && vtPoints <= threshold.maxVT) {
      return threshold.level;
    }
  }
  return 1;
}

export function getLevelBadgeId(level: number): string | null {
  const threshold = LEVEL_THRESHOLDS.find((t) => t.level === level);
  return threshold ? threshold.badgeId : null;
}

export function getUserCurrentLevel(state: GlobalState, userId: string): number {
  const user = state.users.find((u) => u.id === userId);
  if (!user) return 1;
  return calculateUserLevel(user.vtPoints);
}

export function getUserLevelBadgeIds(state: GlobalState, userId: string): string[] {
  return state.userBadges
    .filter((ub) => ub.userId === userId)
    .map((ub) => ub.badgeId)
    .filter((badgeId) => badgeId.startsWith("badge-def-lvl"));
}

export function shouldUpdateUserLevel(
  state: GlobalState,
  userId: string
): { shouldUpdate: boolean; newLevel: number; newBadgeId: string | null; oldBadgeIds: string[] } {
  const currentLevel = getUserCurrentLevel(state, userId);
  const currentLevelBadgeIds = getUserLevelBadgeIds(state, userId);
  const expectedBadgeId = getLevelBadgeId(currentLevel);

  const shouldUpdate = !currentLevelBadgeIds.includes(expectedBadgeId || "");

  return {
    shouldUpdate,
    newLevel: currentLevel,
    newBadgeId: expectedBadgeId,
    oldBadgeIds: currentLevelBadgeIds,
  };
}

export function getNextLevelInfo(vtPoints: number): {
  currentLevel: number;
  nextLevel: number | null;
  vtNeeded: number;
  progress: number;
} {
  const currentLevel = calculateUserLevel(vtPoints);
  const currentThreshold = LEVEL_THRESHOLDS.find((t) => t.level === currentLevel);
  const nextThreshold = LEVEL_THRESHOLDS.find((t) => t.level === currentLevel + 1);

  if (!currentThreshold || !nextThreshold) {
    return {
      currentLevel,
      nextLevel: null,
      vtNeeded: 0,
      progress: 100,
    };
  }

  const vtInCurrentLevel = vtPoints - currentThreshold.minVT;
  const vtRangeInLevel = currentThreshold.maxVT - currentThreshold.minVT + 1;
  const progress = Math.min(100, Math.round((vtInCurrentLevel / vtRangeInLevel) * 100));
  const vtNeeded = nextThreshold.minVT - vtPoints;

  return {
    currentLevel,
    nextLevel: currentLevel + 1,
    vtNeeded: Math.max(0, vtNeeded),
    progress,
  };
}
