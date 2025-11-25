import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Check, X, Clock, AlertCircle, Trophy } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Match {
  id: string;
  sport: string;
  competition: string;
  home_team: string;
  away_team: string;
  start_time: string;
  status: string;
  result: string | null;
  match_type: '2way' | '3way';
}

interface MatchVotes {
  total: number;
  home: number;
  away: number;
  draw: number;
}

export function MatchValidationPanel() {
  const [finishedMatches, setFinishedMatches] = useState<Match[]>([]);
  const [pendingMatches, setPendingMatches] = useState<Match[]>([]);
  const [votes, setVotes] = useState<Record<string, MatchVotes>>({});
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    setLoading(true);

    const { data: matchesData } = await supabase
      .from('matches')
      .select('*')
      .in('status', ['finished', 'live'])
      .order('start_time', { ascending: false });

    if (matchesData) {
      const finished = matchesData.filter(m => m.status === 'finished' && m.result);
      const pending = matchesData.filter(m => m.status === 'finished' && !m.result);

      setFinishedMatches(finished);
      setPendingMatches(pending);

      for (const match of pending) {
        await loadMatchVotes(match.id);
      }
    }

    setLoading(false);
  };

  const loadMatchVotes = async (matchId: string) => {
    const { data } = await supabase
      .from('predictions')
      .select('choice')
      .eq('match_id', matchId);

    if (data) {
      const homeVotes = data.filter(v => v.choice === 'home').length;
      const awayVotes = data.filter(v => v.choice === 'away').length;
      const drawVotes = data.filter(v => v.choice === 'draw').length;

      setVotes(prev => ({
        ...prev,
        [matchId]: {
          total: data.length,
          home: homeVotes,
          away: awayVotes,
          draw: drawVotes
        }
      }));
    }
  };

  const validateMatch = async (matchId: string, result: 'home' | 'away' | 'draw' | 'void') => {
    setProcessing(matchId);

    try {
      const { error: updateError } = await supabase
        .from('matches')
        .update({
          result,
          status: 'finished'
        })
        .eq('id', matchId);

      if (updateError) {
        alert('Erreur lors de la validation du match');
        return;
      }

      if (result !== 'void') {
        const { data: predictions } = await supabase
          .from('predictions')
          .select('id, user_id, choice')
          .eq('match_id', matchId)
          .eq('status', 'pending');

        if (predictions) {
          for (const prediction of predictions) {
            const won = prediction.choice === result;
            const vtDelta = won ? 10 : -5;

            await supabase
              .from('predictions')
              .update({
                status: won ? 'won' : 'lost',
                vt_delta: vtDelta
              })
              .eq('id', prediction.id);

            const { data: currentProfile } = await supabase
              .from('profiles')
              .select('vt_points, total_wins, total_losses, current_streak, best_streak')
              .eq('id', prediction.user_id)
              .single();

            if (currentProfile) {
              const newVtPoints = Math.max(0, currentProfile.vt_points + vtDelta);
              const newTotalWins = won ? currentProfile.total_wins + 1 : currentProfile.total_wins;
              const newTotalLosses = won ? currentProfile.total_losses : currentProfile.total_losses + 1;
              const newCurrentStreak = won ? currentProfile.current_streak + 1 : 0;
              const newBestStreak = Math.max(currentProfile.best_streak, newCurrentStreak);

              await supabase
                .from('profiles')
                .update({
                  vt_points: newVtPoints,
                  total_wins: newTotalWins,
                  total_losses: newTotalLosses,
                  current_streak: newCurrentStreak,
                  best_streak: newBestStreak
                })
                .eq('id', prediction.user_id);
            }
          }
        }
      } else {
        await supabase
          .from('predictions')
          .update({
            status: 'void',
            vt_delta: 0
          })
          .eq('match_id', matchId);
      }

      await loadMatches();
    } catch (error) {
      console.error('Error validating match:', error);
      alert('Une erreur est survenue');
    } finally {
      setProcessing(null);
    }
  };

  const getVotePercentage = (count: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((count / total) * 100);
  };

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Chargement des matchs...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {pendingMatches.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle size={24} className="text-orange-400" />
            <h3 className="text-xl font-bold text-white">
              {pendingMatches.length} MATCHS EN ATTENTE
            </h3>
          </div>
          <p className="text-slate-400 text-sm mb-4">
            Ces matchs sont terminés et nécessitent un résultat pour calculer les points.
          </p>

          <div className="space-y-4">
            {pendingMatches.map((match) => {
              const matchVotes = votes[match.id] || { total: 0, home: 0, away: 0, draw: 0 };
              const homePercent = getVotePercentage(matchVotes.home, matchVotes.total);
              const awayPercent = getVotePercentage(matchVotes.away, matchVotes.total);
              const drawPercent = getVotePercentage(matchVotes.draw, matchVotes.total);

              return (
                <GlassCard key={match.id} className="p-6 border-2 border-orange-500/30">
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 rounded-lg bg-orange-500/20 text-orange-400 text-xs font-bold">
                          {match.sport}
                        </span>
                        <span className="text-slate-400 text-sm">{match.competition}</span>
                      </div>
                      <span className="text-slate-500 text-sm">{matchVotes.total} votes</span>
                    </div>

                    <div className="text-center mb-4">
                      <h4 className="text-lg font-bold text-white mb-1">
                        {match.home_team} vs {match.away_team}
                      </h4>
                      <p className="text-slate-400 text-sm">
                        {new Date(match.start_time).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>

                    {matchVotes.total > 0 && (
                      <div className="mb-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                            <p className="text-emerald-400 font-bold mb-1">{match.home_team}</p>
                            <p className="text-2xl font-black text-white">{homePercent}%</p>
                            <p className="text-xs text-slate-500">{matchVotes.home} votes</p>
                          </div>
                          <div className="bg-slate-800/50 rounded-lg p-3 text-center">
                            <p className="text-blue-400 font-bold mb-1">{match.away_team}</p>
                            <p className="text-2xl font-black text-white">{awayPercent}%</p>
                            <p className="text-xs text-slate-500">{matchVotes.away} votes</p>
                          </div>
                        </div>
                        {match.match_type === '3way' && (
                          <div className="bg-slate-800/50 rounded-lg p-3 text-center mt-2">
                            <p className="text-yellow-400 font-bold mb-1">Match Nul</p>
                            <p className="text-2xl font-black text-white">{drawPercent}%</p>
                            <p className="text-xs text-slate-500">{matchVotes.draw} votes</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-bold text-slate-300 mb-2">Valider le résultat :</p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button
                        onClick={() => validateMatch(match.id, 'home')}
                        disabled={processing === match.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      >
                        <Trophy size={16} className="mr-2" />
                        {match.home_team}
                      </Button>
                      <Button
                        onClick={() => validateMatch(match.id, 'away')}
                        disabled={processing === match.id}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        <Trophy size={16} className="mr-2" />
                        {match.away_team}
                      </Button>
                    </div>
                    {match.match_type === '3way' && (
                      <Button
                        onClick={() => validateMatch(match.id, 'draw')}
                        disabled={processing === match.id}
                        className="w-full bg-yellow-600 hover:bg-yellow-700 text-white"
                      >
                        <Check size={16} className="mr-2" />
                        Match Nul
                      </Button>
                    )}
                    <Button
                      onClick={() => validateMatch(match.id, 'void')}
                      disabled={processing === match.id}
                      variant="secondary"
                      className="w-full"
                    >
                      <X size={16} className="mr-2" />
                      Annuler (votes remboursés)
                    </Button>
                  </div>

                  {processing === match.id && (
                    <div className="mt-4 text-center">
                      <div className="inline-flex items-center gap-2 text-emerald-400">
                        <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm">Validation en cours...</span>
                      </div>
                    </div>
                  )}
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {finishedMatches.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <Check size={24} className="text-emerald-400" />
            <h3 className="text-xl font-bold text-white">
              Matchs validés récemment ({finishedMatches.slice(0, 5).length})
            </h3>
          </div>

          <div className="space-y-3">
            {finishedMatches.slice(0, 5).map((match) => (
              <GlassCard key={match.id} className="p-4 border border-emerald-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold">
                      {match.home_team} vs {match.away_team}
                    </p>
                    <p className="text-slate-400 text-sm">{match.competition}</p>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      {match.result === 'home' && (
                        <span className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 text-sm font-bold flex items-center gap-1">
                          <Trophy size={14} />
                          {match.home_team}
                        </span>
                      )}
                      {match.result === 'away' && (
                        <span className="px-3 py-1 rounded-lg bg-blue-500/20 text-blue-400 text-sm font-bold flex items-center gap-1">
                          <Trophy size={14} />
                          {match.away_team}
                        </span>
                      )}
                      {match.result === 'draw' && (
                        <span className="px-3 py-1 rounded-lg bg-yellow-500/20 text-yellow-400 text-sm font-bold">
                          Match Nul
                        </span>
                      )}
                      {match.result === 'void' && (
                        <span className="px-3 py-1 rounded-lg bg-slate-500/20 text-slate-400 text-sm font-bold">
                          Annulé
                        </span>
                      )}
                    </div>
                    <p className="text-slate-500 text-xs mt-1">
                      {new Date(match.start_time).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {pendingMatches.length === 0 && finishedMatches.length === 0 && (
        <div className="text-center py-12">
          <Clock size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400 text-lg">Aucun match à valider pour le moment</p>
          <p className="text-slate-500 text-sm mt-2">
            Les matchs terminés apparaîtront ici automatiquement
          </p>
        </div>
      )}
    </div>
  );
}
