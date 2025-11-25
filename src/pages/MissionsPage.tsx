import { useState, useEffect } from 'react';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import {
  Target,
  Sparkles,
  TrendingUp,
  Calendar,
  Users,
  Trophy,
  Check,
  Clock,
  Gift
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

export function MissionsPage() {
  const { profile } = useAuth();
  const [missions, setMissions] = useState<any[]>([]);
  const [userMissions, setUserMissions] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claimingId, setClaimingId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const [missionsRes, userMissionsRes, transactionsRes] = await Promise.all([
      supabase.from('missions').select('*').eq('is_active', true).order('mission_type'),
      supabase.from('user_missions').select('*').eq('user_id', profile?.id || ''),
      supabase
        .from('rep_transactions')
        .select('*')
        .eq('user_id', profile?.id || '')
        .order('created_at', { ascending: false })
        .limit(10)
    ]);

    if (missionsRes.data) setMissions(missionsRes.data);
    if (userMissionsRes.data) setUserMissions(userMissionsRes.data);
    if (transactionsRes.data) setTransactions(transactionsRes.data);

    setLoading(false);
  };

  const handleClaim = async (missionId: string) => {
    setClaimingId(missionId);

    const { data, error } = await supabase.rpc('claim_mission_reward', {
      p_mission_id: missionId,
    });

    if (error) {
      alert('Erreur: ' + error.message);
    } else if (data?.success) {
      await loadData();
      alert(`🎉 +${data.reward} REP Points !`);
    } else {
      alert(data?.error || 'Erreur');
    }

    setClaimingId(null);
  };

  const getMissionProgress = (missionId: string) => {
    return userMissions.find((um) => um.mission_id === missionId);
  };

  const getMissionTypeIcon = (type: string) => {
    const icons: Record<string, any> = {
      daily: Calendar,
      weekly: TrendingUp,
      social: Users,
      achievement: Trophy,
      admin_custom: Gift,
    };
    return icons[type] || Target;
  };

  const getMissionTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      daily: 'from-blue-500 to-cyan-500',
      weekly: 'from-purple-500 to-pink-500',
      social: 'from-green-500 to-emerald-500',
      achievement: 'from-orange-500 to-yellow-500',
      admin_custom: 'from-red-500 to-pink-500',
    };
    return colors[type] || 'from-slate-500 to-slate-600';
  };

  const getTransactionIcon = (type: string) => {
    const icons: Record<string, string> = {
      registration: '🎁',
      mission: '🎯',
      purchase: '🛍️',
      admin_grant: '👑',
      prediction_win: '🏆',
      daily_login: '📅',
    };
    return icons[type] || '💎';
  };

  const groupedMissions = missions.reduce((acc, mission) => {
    if (!acc[mission.mission_type]) {
      acc[mission.mission_type] = [];
    }
    acc[mission.mission_type].push(mission);
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <PageLayout pageKey="shop">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center">
                <Target className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">MISSIONS</h1>
                <p className="text-slate-400">Complète des missions pour gagner de la Reputation</p>
              </div>
            </div>

            {/* REP BALANCE */}
            <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border-2 border-emerald-500/50 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="text-emerald-400" size={24} />
                <div>
                  <div className="text-emerald-400 text-2xl font-bold">
                    {profile?.rep_points || 0}
                  </div>
                  <div className="text-slate-400 text-xs">REP (Reputation)</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Chargement...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* MISSIONS */}
            <div className="lg:col-span-2 space-y-6">
              {Object.entries(groupedMissions).map(([type, typeMissions]) => {
                const Icon = getMissionTypeIcon(type);
                const gradient = getMissionTypeColor(type);

                return (
                  <div key={type}>
                    <div className="flex items-center gap-2 mb-4">
                      <div className={`w-8 h-8 bg-gradient-to-r ${gradient} rounded-lg flex items-center justify-center`}>
                        <Icon className="text-white" size={18} />
                      </div>
                      <h2 className="text-white font-bold text-lg uppercase">
                        {type === 'daily' && 'Quotidiennes'}
                        {type === 'weekly' && 'Hebdomadaires'}
                        {type === 'social' && 'Sociales'}
                        {type === 'achievement' && 'Succès'}
                        {type === 'admin_custom' && 'Spéciales'}
                      </h2>
                    </div>

                    <div className="space-y-3">
                      {typeMissions.map((mission) => {
                        const progress = getMissionProgress(mission.id);
                        const currentProgress = progress?.progress || 0;
                        const isCompleted = progress?.completed_at && !progress?.claimed_at;
                        const isClaimed = progress?.claimed_at;
                        const progressPercent = Math.min(
                          (currentProgress / mission.required_count) * 100,
                          100
                        );

                        return (
                          <GlassCard
                            key={mission.id}
                            className={`p-4 ${
                              isCompleted
                                ? 'border-2 border-green-500/50 bg-green-500/10'
                                : isClaimed
                                ? 'opacity-50'
                                : ''
                            }`}
                          >
                            <div className="flex items-start gap-4">
                              {/* ICON */}
                              <div className="text-4xl">{mission.icon}</div>

                              {/* CONTENT */}
                              <div className="flex-1">
                                <div className="flex items-start justify-between mb-2">
                                  <div>
                                    <h3 className="text-white font-bold">{mission.title}</h3>
                                    <p className="text-slate-400 text-sm">{mission.description}</p>
                                  </div>
                                  <div className="flex items-center gap-2 ml-4">
                                    <Sparkles className="text-emerald-400" size={16} />
                                    <span className="text-emerald-400 font-bold">
                                      +{mission.rep_reward}
                                    </span>
                                  </div>
                                </div>

                                {/* PROGRESS BAR */}
                                {!isClaimed && (
                                  <div className="mb-3">
                                    <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                                      <span>Progression</span>
                                      <span>
                                        {currentProgress} / {mission.required_count}
                                      </span>
                                    </div>
                                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                                      <div
                                        className={`h-full bg-gradient-to-r ${gradient} transition-all duration-300`}
                                        style={{ width: `${progressPercent}%` }}
                                      />
                                    </div>
                                  </div>
                                )}

                                {/* ACTION */}
                                {isCompleted ? (
                                  <Button
                                    onClick={() => handleClaim(mission.id)}
                                    disabled={claimingId === mission.id}
                                    className={`w-full bg-gradient-to-r ${gradient} text-white font-bold`}
                                  >
                                    {claimingId === mission.id ? (
                                      'Réclamation...'
                                    ) : (
                                      <>
                                        <Gift size={16} />
                                        Réclamer +{mission.rep_reward} REP
                                      </>
                                    )}
                                  </Button>
                                ) : isClaimed ? (
                                  <div className="flex items-center gap-2 text-green-400 text-sm font-semibold">
                                    <Check size={16} />
                                    Complétée
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2 text-slate-500 text-sm">
                                    <Clock size={16} />
                                    En cours...
                                  </div>
                                )}
                              </div>
                            </div>
                          </GlassCard>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* SIDEBAR - RECENT TRANSACTIONS */}
            <div>
              <GlassCard className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="text-emerald-400" size={20} />
                  <h3 className="text-white font-bold">Historique REP</h3>
                </div>

                {transactions.length === 0 ? (
                  <p className="text-slate-400 text-sm text-center py-8">
                    Aucune transaction
                  </p>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{getTransactionIcon(tx.transaction_type)}</span>
                          <div>
                            <p className="text-white text-sm font-semibold">
                              {tx.description}
                            </p>
                            <p className="text-slate-500 text-xs">
                              {new Date(tx.created_at).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <span className="text-emerald-400 font-bold">
                          +{tx.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </GlassCard>
            </div>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
