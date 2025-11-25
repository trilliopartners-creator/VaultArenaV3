import type { GlobalState, BadgeDefinition, UserBadge } from "../models";

export function getUserBadges(state: GlobalState, userId: string): BadgeDefinition[] {
  const userBadgeIds = state.userBadges
    .filter((ub) => ub.userId === userId)
    .map((ub) => ub.badgeId);

  return state.badgeDefinitions.filter((bd) => userBadgeIds.includes(bd.id));
}

export function userHasCapability(
  state: GlobalState,
  userId: string,
  capability: keyof BadgeDefinition
): boolean {
  const badges = getUserBadges(state, userId);
  return badges.some((badge) => badge[capability] === true);
}

export function userHasBadgeKey(state: GlobalState, userId: string, badgeKey: string): boolean {
  const badges = getUserBadges(state, userId);
  return badges.some((badge) => badge.key === badgeKey);
}

export function userHasBadge(state: GlobalState, userId: string, badgeId: string): boolean {
  return state.userBadges.some((ub) => ub.userId === userId && ub.badgeId === badgeId);
}

export function getCreatorMatchesByUser(state: GlobalState, userId: string) {
  return state.creatorMatches.filter((cm) => cm.creatorUserId === userId);
}

export function getAllCreatorMatchesSorted(state: GlobalState) {
  return [...state.creatorMatches].sort((a, b) => {
    const aTime = new Date(a.startTime).getTime();
    const bTime = new Date(b.startTime).getTime();
    return aTime - bTime;
  });
}

export function getCreators(state: GlobalState) {
  const creatorUserIds = new Set<string>();

  state.userBadges.forEach((ub) => {
    const badge = state.badgeDefinitions.find((bd) => bd.id === ub.badgeId);
    if (badge?.canCreateCreatorMatches) {
      creatorUserIds.add(ub.userId);
    }
  });

  state.creatorMatches.forEach((cm) => {
    creatorUserIds.add(cm.creatorUserId);
  });

  return state.users.filter((u) => creatorUserIds.has(u.id));
}

export function getBadgeColor(rarity: string): string {
  switch (rarity) {
    case "legendary":
      return "text-yellow-400 border-yellow-500/30 bg-yellow-500/10";
    case "epic":
      return "text-purple-400 border-purple-500/30 bg-purple-500/10";
    case "rare":
      return "text-blue-400 border-blue-500/30 bg-blue-500/10";
    default:
      return "text-slate-400 border-slate-500/30 bg-slate-500/10";
  }
}

export function getTagColor(tag: string): string {
  switch (tag) {
    case "SAFE":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "VALUE":
      return "bg-blue-500/20 text-blue-400 border-blue-500/30";
    case "FUN":
      return "bg-purple-500/20 text-purple-400 border-purple-500/30";
    default:
      return "bg-slate-500/20 text-slate-400 border-slate-500/30";
  }
}
