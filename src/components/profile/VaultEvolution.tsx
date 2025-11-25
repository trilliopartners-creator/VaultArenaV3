import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Trophy, Zap, Target, Flame, TrendingUp, CheckCircle, XCircle, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface VaultEvolutionProps {
  userId: string;
  hasCreatorBadge: boolean;
}

type FilterTab = 'all' | 'pending' | 'won' | 'lost';

export function VaultEvolution({ userId, hasCreatorBadge }: VaultEvolutionProps) {
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  useEffect(() => {
    loadPredictions();
  }, [userId]);

  const loadPredictions = async () => {
    try {
      const { data, error } = await supabase
        .from('predictions')
        .select(`
          *,
          match:matches(
            id,
            home_team,
            away_team,
            sport,
            start_time,
            status,
            result
          )
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPredictions(data || []);
    } catch (error) {
      console.error('Error loading predictions:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPredictions = predictions.filter(pred => {
    if (!hasCreatorBadge && pred.match?.status === 'upcoming') {
      return false;
    }

    switch (activeTab) {
      case 'pending':
        return pred.result === null;
      case 'won':
        return pred.result === 'won';
      case 'lost':
        return pred.result === 'lost';
      default:
        return true;
    }
  });

  const stats = {
    total: predictions.filter(p => hasCreatorBadge || p.match?.status !== 'upcoming').length,
    pending: predictions.filter(p => p.result === null && (hasCreatorBadge || p.match?.status !== 'upcoming')).length,
    won: predictions.filter(p => p.result === 'won').length,
    lost: predictions.filter(p => p.result === 'lost').length,
    vtGained: predictions.filter(p => p.result === 'won').reduce((sum, p) => sum + (p.vt_won || 0), 0),
    vtLost: predictions.filter(p => p.result === 'lost').reduce((sum, p) => sum + (p.vt_lost || 0), 0),
  };

  const currentStreak = calculateStreak(predictions);
  const vaultLevel = getVaultLevel(stats.won);

  const tabs = [
    { id: 'all' as FilterTab, label: 'Tous', count: stats.total },
    { id: 'pending' as FilterTab, label: 'En attente', count: stats.pending },
    { id: 'won' as FilterTab, label: 'Victoires', count: stats.won },
    { id: 'lost' as FilterTab, label: 'Défaites', count: stats.lost },
  ];

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement...</p>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-6">
      <GlassCard className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <Zap className="text-yellow-500" size={28} />
              Vault Evolution
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Historique des prédictions Arena
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-3 py-1 rounded-full font-bold ${vaultLevel.color}`}>
                {vaultLevel.icon} {vaultLevel.name}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {vaultLevel.nextWins - stats.won} victoires vers {vaultLevel.nextLevel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-slate-800/50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Target className="text-slate-400" size={18} />
              <p className="text-slate-400 text-sm">Total</p>
            </div>
            <p className="text-2xl font-bold text-white">{stats.total}</p>
          </div>

          <div className="bg-emerald-500/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="text-emerald-400" size={18} />
              <p className="text-emerald-400 text-sm">Victoires</p>
            </div>
            <p className="text-2xl font-bold text-emerald-400">{stats.won}</p>
            <p className="text-xs text-emerald-400 mt-1">+{stats.vtGained} VT</p>
          </div>

          <div className="bg-red-500/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <XCircle className="text-red-400" size={18} />
              <p className="text-red-400 text-sm">Défaites</p>
            </div>
            <p className="text-2xl font-bold text-red-400">{stats.lost}</p>
            <p className="text-xs text-red-400 mt-1">-{stats.vtLost} VT</p>
          </div>

          <div className="bg-slate-500/10 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Clock className="text-slate-400" size={18} />
              <p className="text-slate-400 text-sm">En attente</p>
            </div>
            <p className="text-2xl font-bold text-slate-300">{stats.pending}</p>
          </div>

          <div className={`rounded-lg p-4 ${currentStreak >= 0 ? 'bg-orange-500/10' : 'bg-red-500/10'}`}>
            <div className="flex items-center gap-2 mb-1">
              <Flame className={currentStreak >= 0 ? 'text-orange-400' : 'text-red-400'} size={18} />
              <p className={`text-sm ${currentStreak >= 0 ? 'text-orange-400' : 'text-red-400'}`}>
                Streak
              </p>
            </div>
            <p className={`text-2xl font-bold ${currentStreak >= 0 ? 'text-orange-400' : 'text-red-400'}`}>
              {currentStreak >= 0 ? '+' : ''}{currentStreak}
            </p>
          </div>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white'
                  : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {tab.label}
              <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                activeTab === tab.id ? 'bg-white/20' : 'bg-slate-700'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </GlassCard>

      <div className="space-y-3">
        {filteredPredictions.length === 0 ? (
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">
              {activeTab === 'all' ? 'Aucune prédiction pour le moment' : `Aucune prédiction ${getTabLabel(activeTab)}`}
            </p>
          </GlassCard>
        ) : (
          filteredPredictions.map((prediction) => (
            <PredictionCard key={prediction.id} prediction={prediction} />
          ))
        )}
      </div>
    </div>
  );
}

function PredictionCard({ prediction }: { prediction: any }) {
  const match = prediction.match;
  const isWon = prediction.result === 'won';
  const isLost = prediction.result === 'lost';
  const isPending = prediction.result === null;

  const getResultColor = () => {
    if (isWon) return 'border-emerald-500/30 bg-emerald-500/5';
    if (isLost) return 'border-red-500/30 bg-red-500/5';
    return 'border-slate-700 bg-slate-800/30';
  };

  const getResultIcon = () => {
    if (isWon) return <CheckCircle className="text-emerald-400" size={24} />;
    if (isLost) return <XCircle className="text-red-400" size={24} />;
    return <Clock className="text-slate-400" size={24} />;
  };

  const getVTBadge = () => {
    if (isWon) {
      return (
        <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-sm">
          +{prediction.vt_won || 10} VT
        </span>
      );
    }
    if (isLost) {
      return (
        <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 font-bold text-sm">
          -{prediction.vt_lost || 5} VT
        </span>
      );
    }
    return null;
  };

  return (
    <GlassCard className={`p-5 border ${getResultColor()}`}>
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 mt-1">
          {getResultIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-1 rounded bg-slate-700 text-slate-300 text-xs font-bold">
              {match?.sport || 'Sport'}
            </span>
            {getVTBadge()}
          </div>

          <h4 className="text-lg font-bold text-white mb-2">
            {match?.home_team} vs {match?.away_team}
          </h4>

          <div className="flex items-center gap-4 text-sm mb-3">
            <span className="text-slate-400">
              Choix: <span className="text-white font-semibold">
                {prediction.predicted_winner === 'home' && match?.home_team}
                {prediction.predicted_winner === 'away' && match?.away_team}
                {prediction.predicted_winner === 'draw' && 'Match Nul'}
              </span>
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">
              {new Date(prediction.created_at).toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                year: 'numeric'
              })}
            </span>
          </div>

          {(isWon || isLost) && (
            <div className={`text-sm font-semibold ${isWon ? 'text-emerald-400' : 'text-red-400'}`}>
              {isWon ? '✅ Prédiction correcte' : '❌ Prédiction incorrecte'}
            </div>
          )}

          {isPending && (
            <div className="text-sm text-slate-400">
              ⏳ En attente du résultat
            </div>
          )}
        </div>
      </div>
    </GlassCard>
  );
}

function calculateStreak(predictions: any[]): number {
  let streak = 0;
  const finished = predictions.filter(p => p.result !== null).sort((a, b) =>
    new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  for (const pred of finished) {
    if (pred.result === 'won') {
      streak++;
    } else if (pred.result === 'lost') {
      if (streak > 0) break;
      streak--;
    }
  }

  return streak;
}

function getVaultLevel(wins: number) {
  if (wins >= 100) {
    return {
      name: 'Platinum',
      icon: '💎',
      color: 'bg-purple-500/20 text-purple-400',
      nextLevel: 'Legend',
      nextWins: 200
    };
  }
  if (wins >= 50) {
    return {
      name: 'Gold',
      icon: '🏆',
      color: 'bg-yellow-500/20 text-yellow-400',
      nextLevel: 'Platinum',
      nextWins: 100
    };
  }
  if (wins >= 25) {
    return {
      name: 'Silver',
      icon: '🥈',
      color: 'bg-slate-400/20 text-slate-300',
      nextLevel: 'Gold',
      nextWins: 50
    };
  }
  if (wins >= 10) {
    return {
      name: 'Bronze',
      icon: '🥉',
      color: 'bg-orange-600/20 text-orange-400',
      nextLevel: 'Silver',
      nextWins: 25
    };
  }
  return {
    name: 'Rookie',
    icon: '⭐',
    color: 'bg-slate-600/20 text-slate-400',
    nextLevel: 'Bronze',
    nextWins: 10
  };
}

function getTabLabel(tab: FilterTab): string {
  switch (tab) {
    case 'pending': return 'en attente';
    case 'won': return 'gagnées';
    case 'lost': return 'perdues';
    default: return '';
  }
}
