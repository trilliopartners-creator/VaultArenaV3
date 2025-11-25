import React, { useState } from "react";
import { Pencil, Trash2, CheckCircle } from "lucide-react";
import { Button } from "../ui/Button";
import type { Match, MatchResult } from "../../models";

interface MatchAdminSectionProps {
  matches: Match[];
  predictions: any[];
  onEditMatch: (match: Match) => void;
  onDeleteMatch: (matchId: string) => void;
  onCloseMatch: (matchId: string, result: MatchResult) => void;
}

export function MatchAdminSection({
  matches,
  predictions,
  onEditMatch,
  onDeleteMatch,
  onCloseMatch
}: MatchAdminSectionProps) {
  const [expandedMatch, setExpandedMatch] = useState<string | null>(null);

  const getMatchVotes = (matchId: string) => {
    const matchPredictions = predictions.filter(p => p.matchId === matchId);
    const homeVotes = matchPredictions.filter(p => p.choice === "home").length;
    const awayVotes = matchPredictions.filter(p => p.choice === "away").length;
    const drawVotes = matchPredictions.filter(p => p.choice === "draw").length;

    return {
      total: matchPredictions.length,
      home: homeVotes,
      away: awayVotes,
      draw: drawVotes
    };
  };

  const handleCloseMatch = (matchId: string, result: MatchResult) => {
    if (confirm(`Êtes-vous sûr de vouloir clôturer ce match avec le résultat: ${result === "home" ? "Victoire Choix 1" : result === "away" ? "Victoire Choix 2" : "Match Nul"} ?`)) {
      onCloseMatch(matchId, result);
    }
  };

  const handleDeleteMatch = (matchId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer ce match ? Cette action est irréversible.")) {
      onDeleteMatch(matchId);
    }
  };

  const openMatches = matches.filter(m => m.status === "upcoming" || m.status === "live");
  const finishedMatches = matches.filter(m => m.status === "finished");

  return (
    <div className="space-y-4">
      {openMatches.length > 0 && (
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
          <h3 className="text-lg font-bold text-white mb-4">Matchs ouverts</h3>

          <div className="space-y-3">
            {openMatches.map(match => {
              const votes = getMatchVotes(match.id);
              const isExpanded = expandedMatch === match.id;
              const matchDate = new Date(match.startTime);

              return (
                <div key={match.id} className="bg-slate-800/50 rounded-lg overflow-hidden">
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-400 bg-slate-700 px-2 py-0.5 rounded">
                            {match.sport}
                          </span>
                          {match.status === "live" && (
                            <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                              <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                              LIVE
                            </span>
                          )}
                          {(match as any).is_pinned && (
                            <span className="text-xs font-bold text-yellow-500">🔥 HOT</span>
                          )}
                          {(match as any).is_boosted && (
                            <span className="text-xs font-bold text-cyan-500">⚡ BOOSTED</span>
                          )}
                        </div>

                        <h4 className="text-white font-bold">
                          {match.homeTeam} vs {match.awayTeam}
                        </h4>

                        <p className="text-sm text-slate-400">
                          {match.competition} • {matchDate.toLocaleDateString("fr-FR")} à{" "}
                          {matchDate.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                        </p>

                        <div className="mt-2 text-sm">
                          <span className="text-slate-400">Total: </span>
                          <span className="text-white font-bold">{votes.total} votes</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditMatch(match)}
                          className="p-2 text-slate-400 hover:text-cyan-400 transition-colors"
                          title="Modifier"
                        >
                          <Pencil size={18} />
                        </button>
                        <button
                          onClick={() => handleDeleteMatch(match.id)}
                          className="p-2 text-slate-400 hover:text-red-400 transition-colors"
                          title="Supprimer"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-slate-700/50 rounded px-3 py-2">
                        <div className="text-slate-400 mb-1">Choix 1</div>
                        <div className="text-white font-bold">{match.homeTeam}</div>
                        <div className="text-emerald-400 font-bold">{votes.home} votes</div>
                      </div>

                      <div className="bg-slate-700/50 rounded px-3 py-2">
                        <div className="text-slate-400 mb-1">Choix 2</div>
                        <div className="text-white font-bold">{match.awayTeam}</div>
                        <div className="text-cyan-400 font-bold">{votes.away} votes</div>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => handleCloseMatch(match.id, "home")}
                        className="flex-1 text-xs bg-emerald-600 hover:bg-emerald-500 text-white"
                      >
                        <CheckCircle size={14} className="mr-1" />
                        Close - {match.homeTeam} Wins
                      </Button>

                      {((match as any).match_type === "3way" || (match as any).match_type === "3-way") && (
                        <Button
                          variant="secondary"
                          onClick={() => handleCloseMatch(match.id, "void")}
                          className="flex-1 text-xs bg-slate-600 hover:bg-slate-500 text-white"
                        >
                          <CheckCircle size={14} className="mr-1" />
                          Close - Draw
                        </Button>
                      )}

                      <Button
                        variant="secondary"
                        onClick={() => handleCloseMatch(match.id, "away")}
                        className="flex-1 text-xs bg-cyan-600 hover:bg-cyan-500 text-white"
                      >
                        <CheckCircle size={14} className="mr-1" />
                        Close - {match.awayTeam} Wins
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {finishedMatches.length > 0 && (
        <div className="bg-slate-900 rounded-lg p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-white">Archives</h3>
            <span className="text-sm text-slate-400">{finishedMatches.length} matchs terminés</span>
          </div>

          <div className="space-y-2">
            {finishedMatches.slice(0, 5).map(match => {
              const votes = getMatchVotes(match.id);
              const winner = match.result === "home"
                ? match.homeTeam
                : match.result === "away"
                ? match.awayTeam
                : "Match Nul";

              return (
                <div key={match.id} className="bg-slate-800/30 rounded p-3 flex items-center justify-between">
                  <div className="flex-1">
                    <div className="text-white font-semibold text-sm">
                      {match.homeTeam} vs {match.awayTeam}
                    </div>
                    <div className="text-xs text-emerald-400">
                      Vainqueur: {winner} • {votes.total} votes
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteMatch(match.id)}
                    className="p-2 text-slate-500 hover:text-red-400 transition-colors"
                    title="Supprimer"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
