export type SportType = "Football" | "Tennis" | "Basketball";

export type BadgeRarity = "common" | "rare" | "epic" | "legendary";

export interface BadgeDefinition {
  id: string;
  key: string;
  displayName: string;
  description: string;
  colorHex: string;
  icon?: string;
  rarity: BadgeRarity;
  canAccessAdmin?: boolean;
  canAccessPrime?: boolean;
  canViewVipStats?: boolean;
  canCreateCreatorMatches?: boolean;
  canModerateContent?: boolean;
  canManageBadges?: boolean;
  canManageMatches?: boolean;
  canAccessCreatorPage?: boolean;
  canAccessAmbassadorTools?: boolean;
  canEarnBonusVP?: boolean;
  canAccessBetaFeatures?: boolean;
  canAccessVIPClub?: boolean;
  canAccessPartnerSpace?: boolean;
  hasVIPAvatar?: boolean;
  hasCustomBadgeColor?: boolean;
  vtBonusMultiplier?: number;
  vpBonusMultiplier?: number;
  repBonusMultiplier?: number;
  isAssignableByFounder: boolean;
}

export interface UserBadge {
  userId: string;
  badgeId: string;
  grantedAt: string;
  grantedByUserId?: string;
}

export type UserRole = "founder" | "admin" | "member";

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  country?: string;
  bio?: string;
  role: UserRole;
  level: number;
  vtPoints: number;
  repPoints: number;
  vpPoints: number;
  totalWins: number;
  totalLosses: number;
  bestStreak: number;
  currentStreak: number;
  createdAt: string;
}

export type MatchStatus = "upcoming" | "live" | "finished";
export type MatchResult = "home" | "away" | "void" | null;

export interface Match {
  id: string;
  sport: SportType;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  status: MatchStatus;
  result: MatchResult;
  isPrimeExclusive: boolean;
  is_pinned?: boolean;
  is_boosted?: boolean;
  bonus_multiplier?: number;
  match_type?: "2-way" | "3-way";
  bonus_description?: string;
}

export type PredictionChoice = "home" | "away" | "draw";
export type PredictionStatus = "pending" | "won" | "lost";

export interface Prediction {
  id: string;
  userId: string;
  matchId: string;
  choice: PredictionChoice;
  createdAt: string;
  status: PredictionStatus;
  vtDelta: number;
}

export type NotificationType =
  | "FRIEND_ACTIVITY"
  | "PREDICTION_RESULT"
  | "RANKING_UPDATE"
  | "SYSTEM";

export interface Notification {
  id: string;
  type: NotificationType;
  userId: string;
  message: string;
  createdAt: string;
  isRead: boolean;
}

export interface Artwork {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  creatorUserId: string;
  createdAt: string;
}

export type ArtworkReactionType = "REP" | "GG" | "BOOST";

export interface ArtworkReaction {
  id: string;
  artworkId: string;
  userId: string;
  type: ArtworkReactionType;
  createdAt: string;
}

export interface VideoItem {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  youtubeUrl?: string;
  createdAt: string;
}

export type RepReason =
  | "FRIEND_ADDED"
  | "ART_REACTION"
  | "SOCIAL_ACTIVITY"
  | "ADMIN_ADJUST";

export interface RepTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: RepReason;
  createdAt: string;
}

export type VPReason =
  | "EVENT_WIN"
  | "EVENT_PARTICIPATION"
  | "PREDICTION_CONTEST"
  | "ADMIN_ADJUST";

export interface VaultPointTransaction {
  id: string;
  userId: string;
  amount: number;
  reason: VPReason;
  createdAt: string;
}

export type QuestCategory = "social" | "arena" | "community";
export type QuestRewardType = "VT" | "REP" | "VP";
export type QuestIconType = "telegram" | "youtube" | "x" | "instagram" | "linkedin";

export interface Quest {
  id: string;
  title: string;
  category: QuestCategory;
  rewardType: QuestRewardType;
  rewardAmount: number;
  iconType: QuestIconType;
  actionUrl: string;
  isCompleted: boolean;
}

export type CreatorMatchTag = "SAFE" | "VALUE" | "FUN";

export interface CreatorMatch {
  id: string;
  creatorUserId: string;
  sport: SportType;
  competition?: string;
  homeTeam: string;
  awayTeam: string;
  startTime: string;
  status: MatchStatus;
  creatorComment: string;
  tag: CreatorMatchTag;
  createdAt: string;
  updatedAt?: string;
  result?: MatchResult;
}

export interface GlobalState {
  currentUserId: string;
  users: User[];
  matches: Match[];
  predictions: Prediction[];
  notifications: Notification[];
  artworks: Artwork[];
  artworkReactions: ArtworkReaction[];
  videos: VideoItem[];
  repTransactions: RepTransaction[];
  vaultPointTransactions: VaultPointTransaction[];
  quests: Quest[];
  badgeDefinitions: BadgeDefinition[];
  userBadges: UserBadge[];
  creatorMatches: CreatorMatch[];
}
