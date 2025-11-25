import { useState, useEffect } from 'react';
import { GlassCard } from '../ui/GlassCard';
import { Button } from '../ui/Button';
import { Users, TrendingUp, DollarSign, Award, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface TopReferrer {
  id: string;
  username: string;
  total_conversions: number;
  total_earnings: number;
  total_clicks: number;
}

interface PayoutRequest {
  id: string;
  user_id: string;
  amount: number;
  payment_method: string;
  payment_details: string;
  status: string;
  requested_at: string;
  user: {
    username: string;
  };
}

export function AffiliationAdminPanel() {
  const [topReferrers, setTopReferrers] = useState<TopReferrer[]>([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalStats, setTotalStats] = useState({
    total_clicks: 0,
    total_conversions: 0,
    total_earnings: 0,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    await Promise.all([loadTopReferrers(), loadPayoutRequests(), loadTotalStats()]);
    setLoading(false);
  };

  const loadTopReferrers = async () => {
    const { data, error } = await supabase
      .from('referral_links')
      .select(`
        user_id,
        total_clicks,
        total_conversions,
        total_earnings,
        profiles!inner (
          id,
          username
        )
      `)
      .order('total_earnings', { ascending: false })
      .limit(10);

    if (!error && data) {
      const formatted = data.map((item: any) => ({
        id: item.user_id,
        username: item.profiles.username,
        total_clicks: item.total_clicks,
        total_conversions: item.total_conversions,
        total_earnings: item.total_earnings,
      }));
      setTopReferrers(formatted);
    }
  };

  const loadPayoutRequests = async () => {
    const { data, error } = await supabase
      .from('referral_payouts')
      .select(`
        *,
        profiles!inner (username)
      `)
      .eq('status', 'pending')
      .order('requested_at', { ascending: false });

    if (!error && data) {
      const formatted = data.map((item: any) => ({
        ...item,
        user: { username: item.profiles.username },
      }));
      setPayoutRequests(formatted);
    }
  };

  const loadTotalStats = async () => {
    const { data, error } = await supabase
      .from('referral_links')
      .select('total_clicks, total_conversions, total_earnings');

    if (!error && data) {
      const stats = data.reduce(
        (acc, item) => ({
          total_clicks: acc.total_clicks + (item.total_clicks || 0),
          total_conversions: acc.total_conversions + (item.total_conversions || 0),
          total_earnings: acc.total_earnings + (item.total_earnings || 0),
        }),
        { total_clicks: 0, total_conversions: 0, total_earnings: 0 }
      );
      setTotalStats(stats);
    }
  };

  const handleApprovePayout = async (payoutId: string) => {
    const { error } = await supabase
      .from('referral_payouts')
      .update({
        status: 'approved',
        processed_at: new Date().toISOString(),
      })
      .eq('id', payoutId);

    if (!error) {
      alert('✅ Demande de paiement approuvée');
      loadData();
    } else {
      alert('❌ Erreur: ' + error.message);
    }
  };

  const handleRejectPayout = async (payoutId: string) => {
    const { error } = await supabase
      .from('referral_payouts')
      .update({
        status: 'rejected',
        processed_at: new Date().toISOString(),
      })
      .eq('id', payoutId);

    if (!error) {
      alert('✅ Demande de paiement rejetée');
      loadData();
    } else {
      alert('❌ Erreur: ' + error.message);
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

  return (
    <div className="space-y-6">
      {/* GLOBAL STATS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <TrendingUp className="text-cyan-400" size={24} />
            <div className="text-slate-400 text-sm">Total Clics</div>
          </div>
          <div className="text-white text-3xl font-bold">{totalStats.total_clicks}</div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <Users className="text-emerald-400" size={24} />
            <div className="text-slate-400 text-sm">Total Conversions</div>
          </div>
          <div className="text-white text-3xl font-bold">{totalStats.total_conversions}</div>
        </GlassCard>

        <GlassCard className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <DollarSign className="text-yellow-400" size={24} />
            <div className="text-slate-400 text-sm">Total REP Distribués</div>
          </div>
          <div className="text-white text-3xl font-bold">{totalStats.total_earnings}</div>
        </GlassCard>
      </div>

      {/* TOP REFERRERS */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Award className="text-yellow-400" size={24} />
          <h3 className="text-xl font-bold text-white">Top 10 Affiliés</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left text-slate-400 text-sm font-semibold pb-3">#</th>
                <th className="text-left text-slate-400 text-sm font-semibold pb-3">Membre</th>
                <th className="text-left text-slate-400 text-sm font-semibold pb-3">Clics</th>
                <th className="text-left text-slate-400 text-sm font-semibold pb-3">Conversions</th>
                <th className="text-left text-slate-400 text-sm font-semibold pb-3">REP Gagnés</th>
              </tr>
            </thead>
            <tbody>
              {topReferrers.map((referrer, index) => (
                <tr key={referrer.id} className="border-b border-slate-800">
                  <td className="py-3 text-white font-bold">{index + 1}</td>
                  <td className="py-3 text-white">{referrer.username}</td>
                  <td className="py-3 text-cyan-400">{referrer.total_clicks}</td>
                  <td className="py-3 text-emerald-400">{referrer.total_conversions}</td>
                  <td className="py-3 text-yellow-400 font-bold">{referrer.total_earnings} REP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* PAYOUT REQUESTS */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <DollarSign className="text-emerald-400" size={24} />
          <h3 className="text-xl font-bold text-white">
            Demandes de Paiement ({payoutRequests.length})
          </h3>
        </div>

        {payoutRequests.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            Aucune demande de paiement en attente
          </div>
        ) : (
          <div className="space-y-3">
            {payoutRequests.map((request) => (
              <div
                key={request.id}
                className="bg-slate-900/50 border border-slate-700 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-white font-bold">{request.user.username}</div>
                    <div className="text-slate-400 text-sm">
                      {new Date(request.requested_at).toLocaleDateString('fr-FR')}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-emerald-400 text-2xl font-bold">
                      {request.amount} REP
                    </div>
                  </div>
                </div>

                <div className="mb-3 text-sm">
                  <div className="text-slate-400">Méthode: {request.payment_method}</div>
                  <div className="text-slate-400">Détails: {request.payment_details}</div>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => handleApprovePayout(request.id)}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-600"
                  >
                    <CheckCircle size={18} />
                    Approuver
                  </Button>
                  <Button
                    onClick={() => handleRejectPayout(request.id)}
                    className="flex-1 bg-red-500 hover:bg-red-600"
                  >
                    <XCircle size={18} />
                    Rejeter
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
