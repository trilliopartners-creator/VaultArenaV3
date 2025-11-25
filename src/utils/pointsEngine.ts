import type {
  User,
  Prediction,
  MatchResult,
  Notification,
  RepTransaction,
  VaultPointTransaction,
  RepReason,
  VPReason,
  GlobalState,
  BadgeDefinition,
} from "../models";
import { getUserBadges } from "./badgeHelpers";

const BASE_CORRECT_PREDICTION_POINTS = 10;
const INCORRECT_PREDICTION_POINTS = -5;
const STREAK_THRESHOLDS = [3, 5, 10, 15, 20, 30, 50];
const STREAK_BONUS = 3;

export function calculateBonusMultiplier(
  state: GlobalState,
  userId: string,
  type: "vt" | "vp" | "rep"
): number {
  const badges = getUserBadges(state, userId);
  let maxMultiplier = 1.0;

  badges.forEach((badge: BadgeDefinition) => {
    let multiplier = 1.0;

    if (type === "vt" && badge.vtBonusMultiplier) {
      multiplier = badge.vtBonusMultiplier;
    } else if (type === "vp" && badge.vpBonusMultiplier) {
      multiplier = badge.vpBonusMultiplier;
    } else if (type === "rep" && badge.repBonusMultiplier) {
      multiplier = badge.repBonusMultiplier;
    }

    if (multiplier > maxMultiplier) {
      maxMultiplier = multiplier;
    }
  });

  return maxMultiplier;
}

export function applyBonus(
  baseAmount: number,
  multiplier: number
): number {
  if (baseAmount <= 0) return baseAmount;
  return Math.floor(baseAmount * multiplier);
}

interface MatchResolutionResult {
  updatedUser: User;
  updatedPrediction: Prediction;
  notification: Notification;
}

export function resolvePrediction(
  user: User,
  prediction: Prediction,
  result: MatchResult,
  state?: GlobalState
): MatchResolutionResult {
  if (result === "void" || result === null) {
    return {
      updatedUser: user,
      updatedPrediction: { ...prediction, status: "pending" },
      notification: createNotification(
        user.id,
        "PREDICTION_RESULT",
        "Match annulé - Prono non résolu"
      ),
    };
  }

  const won = prediction.choice === result;
  let vtDelta = won ? BASE_CORRECT_PREDICTION_POINTS : INCORRECT_PREDICTION_POINTS;

  if (state && won) {
    const multiplier = calculateBonusMultiplier(state, user.id, "vt");
    if (multiplier > 1.0) {
      vtDelta = applyBonus(vtDelta, multiplier);
    }
  }

  let newStreak = won ? user.currentStreak + 1 : 0;
  let streakBonus = 0;

  if (won && STREAK_THRESHOLDS.includes(newStreak)) {
    streakBonus = STREAK_BONUS;
  }

  const totalDelta = vtDelta + streakBonus;

  const updatedUser: User = {
    ...user,
    vtPoints: user.vtPoints + totalDelta,
    totalWins: won ? user.totalWins + 1 : user.totalWins,
    totalLosses: won ? user.totalLosses : user.totalLosses + 1,
    currentStreak: newStreak,
    bestStreak: Math.max(user.bestStreak, newStreak),
  };

  const updatedPrediction: Prediction = {
    ...prediction,
    status: won ? "won" : "lost",
    vtDelta: totalDelta,
  };

  let message = won
    ? `✅ Prono gagné ! +${totalDelta} VT${streakBonus > 0 ? ` (dont +${streakBonus} bonus série)` : ""}`
    : `❌ Prono perdu. ${vtDelta} VT`;

  if (state && won) {
    const multiplier = calculateBonusMultiplier(state, user.id, "vt");
    if (multiplier > 1.0) {
      const bonusPercent = Math.round((multiplier - 1) * 100);
      message += ` (+${bonusPercent}% badge bonus)`;
    }
  }

  const notification = createNotification(
    user.id,
    "PREDICTION_RESULT",
    message
  );

  return {
    updatedUser,
    updatedPrediction,
    notification,
  };
}

export function createNotification(
  userId: string,
  type: Notification["type"],
  message: string
): Notification {
  return {
    id: generateId(),
    type,
    userId,
    message,
    createdAt: new Date().toISOString(),
    isRead: false,
  };
}

export function createRepTransaction(
  userId: string,
  amount: number,
  reason: RepReason
): RepTransaction {
  return {
    id: generateId(),
    userId,
    amount,
    reason,
    createdAt: new Date().toISOString(),
  };
}

export function createVaultPointTransaction(
  userId: string,
  amount: number,
  reason: VPReason
): VaultPointTransaction {
  return {
    id: generateId(),
    userId,
    amount,
    reason,
    createdAt: new Date().toISOString(),
  };
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function calculateWinRate(wins: number, losses: number): number {
  const total = wins + losses;
  if (total === 0) return 0;
  return Math.round((wins / total) * 100);
}
