import React, { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { BarChart3, TrendingUp, Users, Trophy, Target, DollarSign, Zap, Crown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

export function StatsAdminPanel() {
  const [stats, setStats] = useState<any>({
    users: 0,
    matches: 0,
    predictions: 0,
    totalVT: 0,
    totalREP: 0,
    totalVP: 0,
    matchesLive: 0,
    matchesUpcoming: 0,
    matchesFinished: 0,
    predictionsWon: 0,
    predictionsLost: 0,
    predictionsPending: 0,
    creatorPredictions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [usersRes, matchesRes, profilesRes] = await Promise.all([
        supabase.from('profiles').select('id, vt_points, rep_points, vp_points'),
        supabase.from('matches').select('id, status'),
        supabase.from('creator_predictions').select('id, status, is_correct'),
      ]);

      const users = usersRes.data || [];
      const matches = matchesRes.data || [];
      const creatorPreds = profilesRes.data || [];

      setStats({
        users: users.length,
        matches: matches.length,
        predictions: 0,
        totalVT: users.reduce((sum, u) => sum + (u.vt_points || 0), 0),
        totalREP: users.reduce((sum, u) => sum + (u.rep_points || 0), 0),
        totalVP: users.reduce((sum, u) => sum + (u.vp_points || 0), 0),
        matchesLive: matches.filter(m => m.status === 'live').length,
        matchesUpcoming: matches.filter(m => m.status === 'upcoming').length,
        matchesFinished: matches.filter(m => m.status === 'finished').length,
        predictionsWon: 0,
        predictionsLost: 0,
        predictionsPending: 0,
        creatorPredictions: creatorPreds.length,
        creatorPredictionsWon: creatorPreds.filter(p => p.is_correct === true).length,
        creatorPredictionsLost: creatorPreds.filter(p => p.is_correct === false).length,
        creatorPredictionsPending: creatorPreds.filter(p => p.is_correct === null).length,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <p className="text-slate-400">Chargement des statistiques...</p>
      </GlassCard>
    );
  }

  const statCards = [
    { label: 'Utilisateurs actifs', value: stats.users, icon: Users, color: 'text-blue-400', bgColor: 'bg-blue-500/20' },
    { label: 'Total VT en circulation', value: stats.totalVT, icon: DollarSign, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    { label: 'Total REP en circulation', value: stats.totalREP, icon: Zap, color: 'text-cyan-400', bgColor: 'bg-cyan-500/20' },
    { label: 'Total VP en circulation', value: stats.totalVP, icon: Crown, color: 'text-yellow-400', bgColor: 'bg-yellow-500/20' },
    { label: 'Matchs totaux', value: stats.matches, icon: Trophy, color: 'text-orange-400', bgColor: 'bg-orange-500/20' },
    { label: 'Matchs en cours', value: stats.matchesLive, icon: TrendingUp, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    { label: 'Matchs à venir', value: stats.matchesUpcoming, icon: Target, color: 'text-slate-400', bgColor: 'bg-slate-500/20' },
    { label: 'Matchs terminés', value: stats.matchesFinished, icon: BarChart3, color: 'text-emerald-400', bgColor: 'bg-emerald-500/20' },
    { label: 'Prédictions Créateurs', value: stats.creatorPredictions, icon: Target, color: 'text-purple-400', bgColor: 'bg-purple-500/20' },
    { label: 'Créateurs Gagnées', value: stats.creatorPredictionsWon, icon: Trophy, color: 'text-green-400', bgColor: 'bg-green-500/20' },
    { label: 'Créateurs Perdues', value: stats.creatorPredictionsLost, icon: Target, color: 'text-red-400', bgColor: 'bg-red-500/20' },
    { label: 'Créateurs En attente', value: stats.creatorPredictionsPending, icon: Target, color: 'text-slate-400', bgColor: 'bg-slate-500/20' },
  ];

  return (
    <>
      <GlassCard className="p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-2xl font-bold text-white flex items-center gap-2">
              <BarChart3 className="text-purple-500" size={28} />
              Statistiques Globales
            </h3>
            <p className="text-slate-400 text-sm mt-1">
              Vue d'ensemble de l'activité de la plateforme
            </p>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <GlassCard key={index} className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="text-slate-400 text-sm mb-1">{stat.label}</div>
                  <div className={`text-3xl font-bold ${stat.color}`}>
                    {stat.value.toLocaleString()}
                  </div>
                </div>
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <Icon size={28} />
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
        <GlassCard className="p-6">
          <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Trophy className="text-orange-400" size={20} />
            Distribution des Matchs
          </h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">À venir</span>
                <span className="text-slate-300">{stats.matchesUpcoming}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-slate-500 h-2 rounded-full"
                  style={{ width: `${(stats.matchesUpcoming / stats.matches) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Live</span>
                <span className="text-red-400">{stats.matchesLive}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${(stats.matchesLive / stats.matches) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Terminés</span>
                <span className="text-emerald-400">{stats.matchesFinished}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-emerald-500 h-2 rounded-full"
                  style={{ width: `${(stats.matchesFinished / stats.matches) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h4 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Target className="text-purple-400" size={20} />
            Prédictions Créateurs
          </h4>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Gagnées</span>
                <span className="text-green-400">{stats.creatorPredictionsWon}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${(stats.creatorPredictionsWon / (stats.creatorPredictions || 1)) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Perdues</span>
                <span className="text-red-400">{stats.creatorPredictionsLost}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-red-500 h-2 rounded-full"
                  style={{ width: `${(stats.creatorPredictionsLost / (stats.creatorPredictions || 1)) * 100}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">En attente</span>
                <span className="text-slate-300">{stats.creatorPredictionsPending}</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-2">
                <div
                  className="bg-slate-500 h-2 rounded-full"
                  style={{ width: `${(stats.creatorPredictionsPending / (stats.creatorPredictions || 1)) * 100}%` }}
                />
              </div>
            </div>
          </div>
        </GlassCard>
      </div>
    </>
  );
}
