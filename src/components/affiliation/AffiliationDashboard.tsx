import { useEffect, useState } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { StatCard } from '../ui/StatCard';
import { ReferralLinkDisplay } from './ReferralLinkDisplay';
import { Users, MousePointerClick, DollarSign, TrendingUp, Award, Calendar } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

interface ReferralStats {
  total_clicks: number;
  total_conversions: number;
  total_earnings: number;
  referral_code: string;
  active_referrals: number;
  pending_earnings: number;
}

interface Referral {
  id: string;
  username: string;
  created_at: string;
  commission_amount: number;
}

export function AffiliationDashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile?.id) {
      loadStats();
      loadReferrals();
    }
  }, [profile?.id]);

  const loadStats = async () => {
    try {
      const { data, error } = await supabase.rpc('get_referral_stats', {
        p_user_id: profile?.id,
      });

      if (error) throw error;
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const loadReferrals = async () => {
    try {
      const { data, error } = await supabase
        .from('referral_conversions')
        .select(`
          id,
          converted_at,
          commission_amount,
          referred_user:referred_user_id (
            username
          )
        `)
        .eq('referrer_id', profile?.id)
        .order('converted_at', { ascending: false });

      if (error) throw error;

      const formatted = data?.map((item: any) => ({
        id: item.id,
        username: item.referred_user?.username || 'Utilisateur',
        created_at: item.converted_at,
        commission_amount: item.commission_amount,
      })) || [];

      setReferrals(formatted);
    } catch (error) {
      console.error('Error loading referrals:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-400">Chargement...</p>
      </div>
    );
  }

  const conversionRate = stats?.total_clicks && stats.total_clicks > 0
    ? ((stats.total_conversions / stats.total_clicks) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-6">
      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<MousePointerClick />}
          label="Total Clics"
          value={stats?.total_clicks || 0}
          accent="cyan"
        />
        <StatCard
          icon={<Users />}
          label="Conversions"
          value={stats?.total_conversions || 0}
          accent="emerald"
        />
        <StatCard
          icon={<TrendingUp />}
          label="Taux Conversion"
          value={`${conversionRate}%`}
          accent="gold"
        />
        <StatCard
          icon={<DollarSign />}
          label="REP Gagnés"
          value={stats?.total_earnings || 0}
          accent="gold"
        />
      </div>

      {/* REFERRAL LINK */}
      {stats?.referral_code && (
        <ReferralLinkDisplay referralCode={stats.referral_code} />
      )}

      {/* EARNINGS OVERVIEW */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
            <Award className="text-white" size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Mes Gains</h3>
            <p className="text-slate-400 text-sm">Résumé de tes commissions</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <div className="text-slate-400 text-sm mb-1">Total Gagné</div>
            <div className="text-emerald-400 text-2xl font-bold">
              {stats?.total_earnings || 0} REP
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <div className="text-slate-400 text-sm mb-1">En Attente</div>
            <div className="text-yellow-400 text-2xl font-bold">
              {stats?.pending_earnings || 0} REP
            </div>
          </div>
          <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-4">
            <div className="text-slate-400 text-sm mb-1">Disponible</div>
            <div className="text-cyan-400 text-2xl font-bold">
              {(profile as any)?.total_referral_earnings || 0} REP
            </div>
          </div>
        </div>
      </GlassCard>

      {/* REFERRALS LIST */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Users className="text-white" size={20} />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Mes Filleuls ({referrals.length})</h3>
            <p className="text-slate-400 text-sm">Liste de tes parrainages</p>
          </div>
        </div>

        {referrals.length === 0 ? (
          <div className="text-center py-8">
            <Users className="text-slate-600 mx-auto mb-3" size={48} />
            <p className="text-slate-400">Aucun filleul pour le moment</p>
            <p className="text-slate-500 text-sm mt-1">
              Partage ton lien pour commencer à gagner des REP !
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {referrals.map((referral) => (
              <div
                key={referral.id}
                className="flex items-center justify-between p-4 bg-slate-900/50 border border-slate-700 rounded-lg hover:border-slate-600 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {referral.username.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="text-white font-semibold">{referral.username}</div>
                    <div className="text-slate-400 text-xs flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(referral.created_at).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-emerald-400 font-bold">+{referral.commission_amount} REP</div>
                  <div className="text-slate-500 text-xs">Commission</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* INFO BANNER */}
      <GlassCard className="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
        <h3 className="text-lg font-bold text-white mb-3">💡 Comment ça marche ?</h3>
        <ul className="space-y-2 text-sm text-slate-300">
          <li className="flex items-start gap-2">
            <span className="text-purple-400 font-bold">1.</span>
            <span>Partage ton lien personnel avec tes amis</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 font-bold">2.</span>
            <span>Ils s'inscrivent via ton lien</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 font-bold">3.</span>
            <span>Tu gagnes <span className="text-emerald-400 font-bold">+50 REP</span> par inscription validée</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-purple-400 font-bold">4.</span>
            <span>Utilise tes REP dans la Boutique ou demande un paiement (1000 REP minimum)</span>
          </li>
        </ul>
      </GlassCard>
    </div>
  );
}
