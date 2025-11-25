import React, { useState, useEffect } from "react";
import { Clock, Users, Crown, Flame, Zap, Gift } from "lucide-react";
import { Button } from "../ui/Button";
import { Chip } from "../ui/Chip";
import type { Match, PredictionChoice } from "../../models";

interface PremiumMatchCardProps {
  match: Match & {
    is_pinned?: boolean;
    is_boosted?: boolean;
    bonus_multiplier?: number;
    match_type?: string;
    bonus_description?: string;
  };
  hasPrediction: boolean;
  userPrediction?: PredictionChoice | null;
  communityVotes?: {
    home: number;
    away: number;
    draw?: number;
    total: number;
  };
  onPlacePrediction: (matchId: string, choice: PredictionChoice | "draw") => void;
}

const SPORT_ICONS: Record<string, string> = {
  Football: "⚽",
  Tennis: "🎾",
  Basketball: "🏀",
  eSport: "🎮"
};

const SPORT_COLORS: Record<string, string> = {
  Football: "bg-emerald-600",
  Tennis: "bg-yellow-600",
  Basketball: "bg-orange-600",
  eSport: "bg-purple-600"
};

export function PremiumMatchCard({
  match,
  hasPrediction,
  userPrediction,
  communityVotes,
  onPlacePrediction
}: PremiumMatchCardProps) {
  const matchDate = new Date(match.startTime);
  const isLive = match.status === "live";
  const isOpen = match.status === "upcoming" || match.status === "live";
  const is3Way = match.match_type === "3way" || match.match_type === "3-way";

  const dateStr = matchDate.toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short"
  }).toUpperCase();

  const timeStr = matchDate.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit"
  });

  const homePercent = communityVotes && communityVotes.total > 0
    ? Math.round((communityVotes.home / communityVotes.total) * 100)
    : 0;

  const awayPercent = communityVotes && communityVotes.total > 0
    ? Math.round((communityVotes.away / communityVotes.total) * 100)
    : 0;

  const drawPercent = communityVotes && communityVotes.draw && communityVotes.total > 0
    ? Math.round((communityVotes.draw / communityVotes.total) * 100)
    : 0;

  const topChoice = homePercent > awayPercent && homePercent > drawPercent
    ? "home"
    : awayPercent > drawPercent
    ? "away"
    : "draw";

  const topTeam = topChoice === "home"
    ? match.homeTeam
    : topChoice === "away"
    ? match.awayTeam
    : "Draw";

  const topPercent = topChoice === "home"
    ? homePercent
    : topChoice === "away"
    ? awayPercent
    : drawPercent;

  return (
    <div
      className={`rounded-lg overflow-hidden transition-all ${
        match.is_pinned
          ? "ring-2 ring-yellow-500/50 shadow-lg shadow-yellow-500/20"
          : "ring-1 ring-slate-700"
      }`}
    >
      <div className="bg-slate-900/95 backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 py-2 border-b border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Clock size={14} />
            <span className="font-bold">{dateStr}</span>
          </div>
          {match.is_pinned && (
            <Chip variant="danger" className="text-xs px-2 py-0.5">
              <Flame size={12} className="inline mr-1" />
              HOT
            </Chip>
          )}
        </div>

        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-3">
            <div className={`${SPORT_COLORS[match.sport] || "bg-slate-600"} px-2 py-1 rounded text-xs font-bold text-white flex items-center gap-1`}>
              <span>{SPORT_ICONS[match.sport] || "🏆"}</span>
              <span>{match.sport.toUpperCase()}</span>
            </div>
            <span className="text-slate-400 text-sm">•</span>
            <span className="text-white font-bold text-sm">
              {match.homeTeam} Vs {match.awayTeam} ({match.competition})
            </span>
            {match.isPrimeExclusive && (
              <Chip variant="prime" className="text-xs px-2 py-0.5">
                <Crown size={10} className="inline mr-1" />
                PRIME
              </Chip>
            )}
          </div>

          <div className="flex items-center gap-3 mb-3 text-sm">
            <div className="flex items-center gap-1 text-slate-400">
              <Clock size={14} />
              <span>{matchDate.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" })} - {timeStr}</span>
            </div>
            <span className="text-slate-600">•</span>
            {isLive ? (
              <div className="flex items-center gap-1 text-red-500 font-bold">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                LIVE
              </div>
            ) : (
              <span className={`font-bold ${isOpen ? "text-emerald-500" : "text-slate-500"}`}>
                {isOpen ? "OPEN" : "CLOSED"}
              </span>
            )}
          </div>

          {match.is_boosted && match.bonus_description && (
            <div className="mb-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg px-3 py-2 flex items-center gap-2">
              <Gift className="text-cyan-400" size={16} />
              <span className="text-cyan-400 text-sm font-semibold">
                {match.bonus_description}
              </span>
            </div>
          )}

          {communityVotes && communityVotes.total > 0 && (
            <div className="mb-3 bg-slate-800/50 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Users size={14} className="text-slate-400" />
                <span className="text-slate-400 text-xs">
                  La communauté vote à <span className="text-white font-bold">{topPercent}%</span> pour{" "}
                  <span className="text-white font-bold">{topTeam}</span>
                </span>
              </div>
            </div>
          )}

          {hasPrediction ? (
            <div className="bg-emerald-500/10 border-2 border-emerald-500/50 rounded-lg p-4 text-center">
              <div className="flex items-center justify-center gap-2 text-emerald-400 font-bold">
                <span className="text-2xl">✓</span>
                <span>Voté</span>
              </div>
            </div>
          ) : (
            <div className={`grid ${is3Way ? "grid-cols-3" : "grid-cols-2"} gap-3`}>
              <VoteOption
                label="1"
                team={match.homeTeam}
                percent={homePercent}
                votes={communityVotes?.home || 0}
                isTop={topChoice === "home"}
                onClick={() => isOpen && onPlacePrediction(match.id, "home")}
                disabled={!isOpen}
              />

              {is3Way && (
                <VoteOption
                  label="X"
                  team="Draw"
                  percent={drawPercent}
                  votes={communityVotes?.draw || 0}
                  isTop={topChoice === "draw"}
                  onClick={() => isOpen && onPlacePrediction(match.id, "draw")}
                  disabled={!isOpen}
                />
              )}

              <VoteOption
                label="2"
                team={match.awayTeam}
                percent={awayPercent}
                votes={communityVotes?.away || 0}
                isTop={topChoice === "away"}
                onClick={() => isOpen && onPlacePrediction(match.id, "away")}
                disabled={!isOpen}
              />
            </div>
          )}

          {match.isPrimeExclusive && (
            <div className="mt-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <Crown className="text-yellow-400" size={16} />
                <span className="text-yellow-400 text-sm font-semibold">
                  Analyses & Stats avancées
                </span>
              </div>
              <div className="mt-2">
                <button className="bg-yellow-600 hover:bg-yellow-500 text-white text-xs font-bold px-4 py-1 rounded">
                  <Crown size={12} className="inline mr-1" />
                  BADGE VIP REQUIS
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface VoteOptionProps {
  label: string;
  team: string;
  percent: number;
  votes: number;
  isTop: boolean;
  onClick: () => void;
  disabled: boolean;
}

function VoteOption({ label, team, percent, votes, isTop, onClick, disabled }: VoteOptionProps) {
  const [hovered, setHovered] = useState(false);

  const bgColor = isTop
    ? "bg-gradient-to-br from-yellow-600/20 to-yellow-700/20 border-yellow-500/40"
    : "bg-slate-800/50 border-slate-700";

  const textColor = isTop ? "text-yellow-400" : "text-slate-400";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`
        relative overflow-hidden rounded-lg border-2 p-4 transition-all duration-300
        ${bgColor}
        ${!disabled && "hover:scale-105 hover:shadow-lg hover:shadow-yellow-500/20 hover:border-yellow-500/60"}
        ${disabled && "opacity-50 cursor-not-allowed"}
      `}
    >
      {hovered && !disabled && (
        <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/10 to-transparent" />
      )}

      <div className="relative z-10">
        <div className={`text-xs font-bold mb-1 ${textColor}`}>{label}</div>
        <div className="text-white font-bold text-sm mb-2 truncate">{team}</div>
        <div className={`text-3xl font-black ${isTop ? "text-yellow-400" : "text-slate-300"}`}>
          {percent}<span className="text-xl">%</span>
        </div>
      </div>
    </button>
  );
}
