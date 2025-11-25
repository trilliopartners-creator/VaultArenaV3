import React, { createContext, useContext, useReducer, ReactNode } from "react";
import type {
  GlobalState,
  Match,
  PredictionChoice,
  MatchResult,
  Artwork,
  ArtworkReactionType,
  VideoItem,
  RepReason,
  VPReason,
  User,
  Quest,
  CreatorMatch,
  BadgeDefinition,
  UserBadge,
  SportType,
  CreatorMatchTag,
  MatchStatus,
} from "../models";
import {
  resolvePrediction,
  createNotification,
  createRepTransaction,
  createVaultPointTransaction,
  generateId,
} from "../utils/pointsEngine";
import { initialState } from "./dummyData";
import { userHasCapability } from "../utils/badgeHelpers";
import { shouldUpdateUserLevel } from "../utils/levelBadgeHelpers";

type Action =
  | { type: "PLACE_PREDICTION"; payload: { matchId: string; choice: PredictionChoice } }
  | { type: "RESOLVE_MATCH"; payload: { matchId: string; result: MatchResult } }
  | { type: "ADD_ARTWORK"; payload: Omit<Artwork, "id" | "createdAt"> }
  | {
      type: "REACT_TO_ARTWORK";
      payload: { artworkId: string; reactionType: ArtworkReactionType };
    }
  | { type: "ADD_VIDEO"; payload: Omit<VideoItem, "id" | "createdAt"> }
  | { type: "ADD_REP"; payload: { userId: string; amount: number; reason: RepReason } }
  | { type: "ADD_VP"; payload: { userId: string; amount: number; reason: VPReason } }
  | { type: "ADD_VT"; payload: { userId: string; amount: number } }
  | { type: "MARK_NOTIFICATION_READ"; payload: string }
  | { type: "CREATE_MATCH"; payload: Omit<Match, "id"> }
  | {
      type: "UPDATE_MATCH";
      payload: { matchId: string; updates: Partial<Omit<Match, "id">> };
    }
  | { type: "UPDATE_USER"; payload: { userId: string; updates: Partial<User> } }
  | { type: "CREATE_QUEST"; payload: Omit<Quest, "id"> }
  | { type: "UPDATE_QUEST"; payload: { questId: string; updates: Partial<Omit<Quest, "id">> } }
  | { type: "DELETE_QUEST"; payload: string }
  | {
      type: "CREATE_CREATOR_MATCH";
      payload: {
        sport: SportType;
        competition?: string;
        homeTeam: string;
        awayTeam: string;
        startTime: string;
        creatorComment: string;
        tag: CreatorMatchTag;
      };
    }
  | {
      type: "UPDATE_CREATOR_MATCH";
      payload: { matchId: string; updates: Partial<Omit<CreatorMatch, "id" | "creatorUserId" | "createdAt">> };
    }
  | { type: "DELETE_CREATOR_MATCH"; payload: string }
  | { type: "CREATE_BADGE_DEFINITION"; payload: Omit<BadgeDefinition, "id"> }
  | { type: "UPDATE_BADGE_DEFINITION"; payload: { badgeId: string; updates: Partial<Omit<BadgeDefinition, "id">> } }
  | { type: "DELETE_BADGE_DEFINITION"; payload: string }
  | { type: "ASSIGN_BADGE_TO_USER"; payload: { userId: string; badgeId: string } }
  | { type: "REVOKE_BADGE_FROM_USER"; payload: { userId: string; badgeId: string } };

function vaultReducer(state: GlobalState, action: Action): GlobalState {
  switch (action.type) {
    case "PLACE_PREDICTION": {
      const { matchId, choice } = action.payload;
      const match = state.matches.find((m) => m.id === matchId);
      if (!match) {
        console.warn(`Match ${matchId} not found`);
        return state;
      }

      const existingPrediction = state.predictions.find(
        (p) => p.userId === state.currentUserId && p.matchId === matchId
      );
      if (existingPrediction) {
        console.warn(`Prediction already exists for match ${matchId}`);
        return state;
      }

      const newPrediction = {
        id: generateId(),
        userId: state.currentUserId,
        matchId,
        choice,
        createdAt: new Date().toISOString(),
        status: "pending" as const,
        vtDelta: 0,
      };

      const notification = createNotification(
        state.currentUserId,
        "SYSTEM",
        `Prono enregistré : ${match.homeTeam} vs ${match.awayTeam}`
      );

      return {
        ...state,
        predictions: [...state.predictions, newPrediction],
        notifications: [...state.notifications, notification],
      };
    }

    case "RESOLVE_MATCH": {
      const { matchId, result } = action.payload;
      const match = state.matches.find((m) => m.id === matchId);
      if (!match) {
        console.warn(`Match ${matchId} not found`);
        return state;
      }

      const matchPredictions = state.predictions.filter((p) => p.matchId === matchId);
      let updatedUsers = [...state.users];
      let updatedPredictions = [...state.predictions];
      let newNotifications = [...state.notifications];

      matchPredictions.forEach((prediction) => {
        const userIndex = updatedUsers.findIndex((u) => u.id === prediction.userId);
        if (userIndex === -1) {
          console.warn(`User ${prediction.userId} not found`);
          return;
        }

        const user = updatedUsers[userIndex];
        const resolutionResult = resolvePrediction(user, prediction, result, state);

        updatedUsers[userIndex] = resolutionResult.updatedUser;

        const predIndex = updatedPredictions.findIndex((p) => p.id === prediction.id);
        if (predIndex !== -1) {
          updatedPredictions[predIndex] = resolutionResult.updatedPrediction;
        }

        newNotifications.push(resolutionResult.notification);
      });

      const updatedMatches = state.matches.map((m) =>
        m.id === matchId ? { ...m, status: "finished" as const, result } : m
      );

      return {
        ...state,
        users: updatedUsers,
        predictions: updatedPredictions,
        matches: updatedMatches,
        notifications: newNotifications,
      };
    }

    case "ADD_ARTWORK": {
      const newArtwork: Artwork = {
        ...action.payload,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };

      return {
        ...state,
        artworks: [...state.artworks, newArtwork],
      };
    }

    case "REACT_TO_ARTWORK": {
      const { artworkId, reactionType } = action.payload;
      const artwork = state.artworks.find((a) => a.id === artworkId);
      if (!artwork) {
        console.warn(`Artwork ${artworkId} not found`);
        return state;
      }

      const existingReaction = state.artworkReactions.find(
        (r) => r.artworkId === artworkId && r.userId === state.currentUserId
      );
      if (existingReaction) {
        console.warn(`User already reacted to artwork ${artworkId}`);
        return state;
      }

      const newReaction = {
        id: generateId(),
        artworkId,
        userId: state.currentUserId,
        type: reactionType,
        createdAt: new Date().toISOString(),
      };

      const repAmount = reactionType === "BOOST" ? 10 : reactionType === "GG" ? 5 : 2;
      const repTransaction = createRepTransaction(
        state.currentUserId,
        repAmount,
        "ART_REACTION"
      );

      const userIndex = state.users.findIndex((u) => u.id === state.currentUserId);
      if (userIndex === -1) {
        console.warn(`Current user not found`);
        return state;
      }

      const updatedUsers = [...state.users];
      updatedUsers[userIndex] = {
        ...updatedUsers[userIndex],
        repPoints: updatedUsers[userIndex].repPoints + repAmount,
      };

      return {
        ...state,
        artworkReactions: [...state.artworkReactions, newReaction],
        repTransactions: [...state.repTransactions, repTransaction],
        users: updatedUsers,
      };
    }

    case "ADD_VIDEO": {
      const newVideo: VideoItem = {
        ...action.payload,
        id: generateId(),
        createdAt: new Date().toISOString(),
      };

      return {
        ...state,
        videos: [...state.videos, newVideo],
      };
    }

    case "ADD_REP": {
      const { userId, amount, reason } = action.payload;
      const userIndex = state.users.findIndex((u) => u.id === userId);
      if (userIndex === -1) {
        console.warn(`User ${userId} not found`);
        return state;
      }

      const repTransaction = createRepTransaction(userId, amount, reason);
      const updatedUsers = [...state.users];
      updatedUsers[userIndex] = {
        ...updatedUsers[userIndex],
        repPoints: updatedUsers[userIndex].repPoints + amount,
      };

      return {
        ...state,
        users: updatedUsers,
        repTransactions: [...state.repTransactions, repTransaction],
      };
    }

    case "ADD_VP": {
      const { userId, amount, reason } = action.payload;
      const userIndex = state.users.findIndex((u) => u.id === userId);
      if (userIndex === -1) {
        console.warn(`User ${userId} not found`);
        return state;
      }

      const vpTransaction = createVaultPointTransaction(userId, amount, reason);
      const updatedUsers = [...state.users];
      updatedUsers[userIndex] = {
        ...updatedUsers[userIndex],
        vpPoints: updatedUsers[userIndex].vpPoints + amount,
      };

      return {
        ...state,
        users: updatedUsers,
        vaultPointTransactions: [...state.vaultPointTransactions, vpTransaction],
      };
    }

    case "ADD_VT": {
      const { userId, amount } = action.payload;
      const userIndex = state.users.findIndex((u) => u.id === userId);
      if (userIndex === -1) {
        console.warn(`User ${userId} not found`);
        return state;
      }

      const updatedUsers = [...state.users];
      updatedUsers[userIndex] = {
        ...updatedUsers[userIndex],
        vtPoints: updatedUsers[userIndex].vtPoints + amount,
      };

      let newState = {
        ...state,
        users: updatedUsers,
      };

      const levelUpdate = shouldUpdateUserLevel(newState, userId);
      if (levelUpdate.shouldUpdate && levelUpdate.newBadgeId) {
        let updatedUserBadges = [...newState.userBadges];

        levelUpdate.oldBadgeIds.forEach((oldBadgeId) => {
          updatedUserBadges = updatedUserBadges.filter(
            (ub) => !(ub.userId === userId && ub.badgeId === oldBadgeId)
          );
        });

        const newUserBadge: UserBadge = {
          userId,
          badgeId: levelUpdate.newBadgeId,
          grantedAt: new Date().toISOString(),
        };
        updatedUserBadges.push(newUserBadge);

        const levelNotification = createNotification(
          userId,
          "SYSTEM",
          `🎉 Niveau ${levelUpdate.newLevel} atteint ! Continue comme ça !`
        );

        newState = {
          ...newState,
          userBadges: updatedUserBadges,
          notifications: [...newState.notifications, levelNotification],
        };
      }

      return newState;
    }

    case "MARK_NOTIFICATION_READ": {
      const updatedNotifications = state.notifications.map((n) =>
        n.id === action.payload ? { ...n, isRead: true } : n
      );

      return {
        ...state,
        notifications: updatedNotifications,
      };
    }

    case "CREATE_MATCH": {
      const newMatch: Match = {
        ...action.payload,
        id: generateId(),
      };

      return {
        ...state,
        matches: [...state.matches, newMatch],
      };
    }

    case "UPDATE_MATCH": {
      const { matchId, updates } = action.payload;
      const updatedMatches = state.matches.map((m) =>
        m.id === matchId ? { ...m, ...updates } : m
      );

      return {
        ...state,
        matches: updatedMatches,
      };
    }

    case "UPDATE_USER": {
      const { userId, updates } = action.payload;
      const updatedUsers = state.users.map((u) =>
        u.id === userId ? { ...u, ...updates } : u
      );

      return {
        ...state,
        users: updatedUsers,
      };
    }

    case "CREATE_QUEST": {
      const newQuest: Quest = {
        ...action.payload,
        id: generateId(),
      };

      return {
        ...state,
        quests: [...state.quests, newQuest],
      };
    }

    case "UPDATE_QUEST": {
      const { questId, updates } = action.payload;
      const updatedQuests = state.quests.map((q) =>
        q.id === questId ? { ...q, ...updates } : q
      );

      return {
        ...state,
        quests: updatedQuests,
      };
    }

    case "DELETE_QUEST": {
      const questId = action.payload;
      const updatedQuests = state.quests.filter((q) => q.id !== questId);

      return {
        ...state,
        quests: updatedQuests,
      };
    }

    case "CREATE_CREATOR_MATCH": {
      if (!userHasCapability(state, state.currentUserId, "canCreateCreatorMatches")) {
        console.warn("User does not have permission to create creator matches");
        return state;
      }

      const newMatch: CreatorMatch = {
        id: generateId(),
        creatorUserId: state.currentUserId,
        ...action.payload,
        status: "upcoming",
        createdAt: new Date().toISOString(),
      };

      return {
        ...state,
        creatorMatches: [...state.creatorMatches, newMatch],
      };
    }

    case "UPDATE_CREATOR_MATCH": {
      const { matchId, updates } = action.payload;
      const match = state.creatorMatches.find((m) => m.id === matchId);
      if (!match) {
        console.warn(`Creator match ${matchId} not found`);
        return state;
      }

      const canUpdate =
        match.creatorUserId === state.currentUserId ||
        userHasCapability(state, state.currentUserId, "canAccessAdmin") ||
        userHasCapability(state, state.currentUserId, "canManageBadges");

      if (!canUpdate) {
        console.warn("User does not have permission to update this match");
        return state;
      }

      const updatedMatches = state.creatorMatches.map((m) =>
        m.id === matchId
          ? { ...m, ...updates, updatedAt: new Date().toISOString() }
          : m
      );

      return {
        ...state,
        creatorMatches: updatedMatches,
      };
    }

    case "DELETE_CREATOR_MATCH": {
      const matchId = action.payload;
      const match = state.creatorMatches.find((m) => m.id === matchId);
      if (!match) {
        console.warn(`Creator match ${matchId} not found`);
        return state;
      }

      const canDelete =
        match.creatorUserId === state.currentUserId ||
        userHasCapability(state, state.currentUserId, "canAccessAdmin") ||
        userHasCapability(state, state.currentUserId, "canManageBadges");

      if (!canDelete) {
        console.warn("User does not have permission to delete this match");
        return state;
      }

      return {
        ...state,
        creatorMatches: state.creatorMatches.filter((m) => m.id !== matchId),
      };
    }

    case "CREATE_BADGE_DEFINITION": {
      if (!userHasCapability(state, state.currentUserId, "canManageBadges")) {
        console.warn("User does not have permission to create badge definitions");
        return state;
      }

      const newBadge: BadgeDefinition = {
        id: generateId(),
        ...action.payload,
      };

      return {
        ...state,
        badgeDefinitions: [...state.badgeDefinitions, newBadge],
      };
    }

    case "UPDATE_BADGE_DEFINITION": {
      if (!userHasCapability(state, state.currentUserId, "canManageBadges")) {
        console.warn("User does not have permission to update badge definitions");
        return state;
      }

      const { badgeId, updates } = action.payload;
      const updatedBadges = state.badgeDefinitions.map((b) =>
        b.id === badgeId ? { ...b, ...updates } : b
      );

      return {
        ...state,
        badgeDefinitions: updatedBadges,
      };
    }

    case "DELETE_BADGE_DEFINITION": {
      if (!userHasCapability(state, state.currentUserId, "canManageBadges")) {
        console.warn("User does not have permission to delete badge definitions");
        return state;
      }

      const badgeId = action.payload;
      const badge = state.badgeDefinitions.find((b) => b.id === badgeId);

      if (badge && (badge.key === "FOUNDER" || badge.key === "ADMIN")) {
        console.warn("Cannot delete core badge");
        return state;
      }

      return {
        ...state,
        badgeDefinitions: state.badgeDefinitions.filter((b) => b.id !== badgeId),
        userBadges: state.userBadges.filter((ub) => ub.badgeId !== badgeId),
      };
    }

    case "ASSIGN_BADGE_TO_USER": {
      if (!userHasCapability(state, state.currentUserId, "canManageBadges")) {
        console.warn("User does not have permission to assign badges");
        return state;
      }

      const { userId, badgeId } = action.payload;
      const exists = state.userBadges.some(
        (ub) => ub.userId === userId && ub.badgeId === badgeId
      );

      if (exists) {
        console.warn("User already has this badge");
        return state;
      }

      const newUserBadge: UserBadge = {
        userId,
        badgeId,
        grantedAt: new Date().toISOString(),
        grantedByUserId: state.currentUserId,
      };

      return {
        ...state,
        userBadges: [...state.userBadges, newUserBadge],
      };
    }

    case "REVOKE_BADGE_FROM_USER": {
      if (!userHasCapability(state, state.currentUserId, "canManageBadges")) {
        console.warn("User does not have permission to revoke badges");
        return state;
      }

      const { userId, badgeId } = action.payload;
      const badge = state.badgeDefinitions.find((b) => b.id === badgeId);
      const user = state.users.find((u) => u.id === userId);

      if (badge?.key === "FOUNDER" && user?.username === "TRILLIO") {
        const founderCount = state.userBadges.filter(
          (ub) => ub.badgeId === badgeId
        ).length;
        if (founderCount <= 1) {
          console.warn("Cannot remove FOUNDER badge from TRILLIO (last founder)");
          return state;
        }
      }

      return {
        ...state,
        userBadges: state.userBadges.filter(
          (ub) => !(ub.userId === userId && ub.badgeId === badgeId)
        ),
      };
    }

    default:
      return state;
  }
}

interface VaultContextType {
  state: GlobalState;
  dispatch: React.Dispatch<Action>;
}

const VaultContext = createContext<VaultContextType | undefined>(undefined);

export function VaultProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(vaultReducer, initialState);

  return (
    <VaultContext.Provider value={{ state, dispatch }}>
      {children}
    </VaultContext.Provider>
  );
}

export function useVaultState() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error("useVaultState must be used within VaultProvider");
  }
  return context.state;
}

export function useVaultActions() {
  const context = useContext(VaultContext);
  if (!context) {
    throw new Error("useVaultActions must be used within VaultProvider");
  }

  const { dispatch } = context;

  return {
    placePrediction: (matchId: string, choice: PredictionChoice) =>
      dispatch({ type: "PLACE_PREDICTION", payload: { matchId, choice } }),

    resolveMatch: (matchId: string, result: MatchResult) =>
      dispatch({ type: "RESOLVE_MATCH", payload: { matchId, result } }),

    addArtwork: (artwork: Omit<Artwork, "id" | "createdAt">) =>
      dispatch({ type: "ADD_ARTWORK", payload: artwork }),

    reactToArtwork: (artworkId: string, reactionType: ArtworkReactionType) =>
      dispatch({ type: "REACT_TO_ARTWORK", payload: { artworkId, reactionType } }),

    addVideo: (video: Omit<VideoItem, "id" | "createdAt">) =>
      dispatch({ type: "ADD_VIDEO", payload: video }),

    addRep: (userId: string, amount: number, reason: RepReason) =>
      dispatch({ type: "ADD_REP", payload: { userId, amount, reason } }),

    addVaultPoints: (userId: string, amount: number, reason: VPReason) =>
      dispatch({ type: "ADD_VP", payload: { userId, amount, reason } }),

    addVT: (userId: string, amount: number) =>
      dispatch({ type: "ADD_VT", payload: { userId, amount } }),

    markNotificationAsRead: (notificationId: string) =>
      dispatch({ type: "MARK_NOTIFICATION_READ", payload: notificationId }),

    createMatch: (match: Omit<Match, "id">) =>
      dispatch({ type: "CREATE_MATCH", payload: match }),

    updateMatch: (matchId: string, updates: Partial<Omit<Match, "id">>) =>
      dispatch({ type: "UPDATE_MATCH", payload: { matchId, updates } }),

    updateUser: (userId: string, updates: Partial<User>) =>
      dispatch({ type: "UPDATE_USER", payload: { userId, updates } }),

    createQuest: (quest: Omit<Quest, "id">) =>
      dispatch({ type: "CREATE_QUEST", payload: quest }),

    updateQuest: (questId: string, updates: Partial<Omit<Quest, "id">>) =>
      dispatch({ type: "UPDATE_QUEST", payload: { questId, updates } }),

    deleteQuest: (questId: string) =>
      dispatch({ type: "DELETE_QUEST", payload: questId }),

    createCreatorMatch: (input: {
      sport: SportType;
      competition?: string;
      homeTeam: string;
      awayTeam: string;
      startTime: string;
      creatorComment: string;
      tag: CreatorMatchTag;
    }) => dispatch({ type: "CREATE_CREATOR_MATCH", payload: input }),

    updateCreatorMatch: (
      matchId: string,
      updates: Partial<Omit<CreatorMatch, "id" | "creatorUserId" | "createdAt">>
    ) => dispatch({ type: "UPDATE_CREATOR_MATCH", payload: { matchId, updates } }),

    deleteCreatorMatch: (matchId: string) =>
      dispatch({ type: "DELETE_CREATOR_MATCH", payload: matchId }),

    createBadgeDefinition: (badge: Omit<BadgeDefinition, "id">) =>
      dispatch({ type: "CREATE_BADGE_DEFINITION", payload: badge }),

    updateBadgeDefinition: (
      badgeId: string,
      updates: Partial<Omit<BadgeDefinition, "id">>
    ) => dispatch({ type: "UPDATE_BADGE_DEFINITION", payload: { badgeId, updates } }),

    deleteBadgeDefinition: (badgeId: string) =>
      dispatch({ type: "DELETE_BADGE_DEFINITION", payload: badgeId }),

    assignBadgeToUser: (userId: string, badgeId: string) =>
      dispatch({ type: "ASSIGN_BADGE_TO_USER", payload: { userId, badgeId } }),

    revokeBadgeFromUser: (userId: string, badgeId: string) =>
      dispatch({ type: "REVOKE_BADGE_FROM_USER", payload: { userId, badgeId } }),
  };
}
