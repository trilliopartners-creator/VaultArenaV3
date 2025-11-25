import type { User, Match } from "../models";

export function getUserRankByVT(users: User[], userId: string): number {
  const sortedUsers = [...users].sort((a, b) => b.vtPoints - a.vtPoints);
  const rank = sortedUsers.findIndex((u) => u.id === userId);
  return rank === -1 ? users.length : rank + 1;
}

export function getUpcomingMatchesCount(matches: Match[]): number {
  return matches.filter((m) => m.status === "upcoming" || m.status === "live").length;
}

export function getTotalVTDistributed(users: User[]): number {
  return users.reduce((sum, user) => sum + user.vtPoints, 0);
}

export function getTotalREPDistributed(users: User[]): number {
  return users.reduce((sum, user) => sum + user.repPoints, 0);
}

export function getTotalVPDistributed(users: User[]): number {
  return users.reduce((sum, user) => sum + user.vpPoints, 0);
}

export function formatRank(rank: number): string {
  return `#${rank}`;
}

export function formatWinRate(wins: number, losses: number): string {
  const total = wins + losses;
  if (total === 0) return "0%";
  const rate = Math.round((wins / total) * 100);
  return `${rate}%`;
}
