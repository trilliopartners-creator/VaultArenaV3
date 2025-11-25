import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Trophy, Crown, TrendingUp, Target, Flame, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth, useHasBadge } from '../hooks/useAuth';

type LeaderboardFilter = 'global' | 'prime';
type TimeFilter = 'all' | 'monthly' | 'yearly' | 'hall_of_fame';

export function ClassementPage() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [boardFilter, setBoardFilter] = useState<LeaderboardFilter>('global');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOnly, setActiveOnly] = useState(false);

  useEffect(() => {
    loadLeaderboard();
  }, [boardFilter, timeFilter]);

  const loadLeaderboard = async () => {
    setLoading(true);

    let query = supabase
      .from('profiles')
      .select(`
        *,
        badges:user_badges!user_badges_user_id_fkey(
          badge:badge_definitions(*)
        )
      `)
      .order('vt_points', { ascending: false });

    const { data } = await query;

    if (data) {
      let filtered = data;

      if (boardFilter === 'prime') {
        filtered = data.filter((m) =>
          m.badges?.some((ub: any) => ub.badge?.badge_key === 'prime')
        );
      }

      setMembers(filtered);
    }

    setLoading(false);
  };

  const filteredMembers = members.filter((member) => {
    if (searchQuery) {
      const search = searchQuery.toLowerCase();
      if (
        !member.display_name?.toLowerCase().includes(search) &&
        !member.username?.toLowerCase().includes(search)
      ) {
        return false;
      }
    }

    if (activeOnly) {
      const hasActivity = (member.total_wins || 0) + (member.total_losses || 0) > 0;
      if (!hasActivity) return false;
    }

    return true;
  });

  const userRank = filteredMembers.findIndex((m) => m.id === profile?.id) + 1;

  const calculatePrecision = (member: any) => {
    const total = (member.total_wins || 0) + (member.total_losses || 0);
    if (total === 0) return 0;
    return Math.round(((member.total_wins || 0) / total) * 100);
  };

  const getBadges = (member: any) => {
    if (!member.badges) return [];
    return member.badges
      .map((ub: any) => ub.badge)
      .filter((b: any) => b && b.badge_key !== 'lvl_1');
  };

  const getBadgeIcon = (badgeKey: string) => {
    const icons: Record<string, string> = {
      prime: '⭐',
      founder: '👑',
      vipclub: '👑',
      creator: '🎨',
      admin: '🛡️',
    };
    return icons[badgeKey] || '🏅';
  };

  return (
    <PageLayout pageKey="classement">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-yellow-500/20 rounded-lg flex items-center justify-center">
              <Trophy className="text-yellow-400" size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">CLASSEMENT</h1>
              <p className="text-slate-400 text-sm">Top joueurs de Vault Arena</p>
            </div>
          </div>
        </div>

        {/* TABS */}
        <div className="flex items-center gap-2 mb-6">
          <button
            onClick={() => setBoardFilter('global')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              boardFilter === 'global'
                ? 'bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border-2 border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            <Trophy size={16} />
            Global
          </button>
          <button
            onClick={() => setBoardFilter('prime')}
            className={`px-6 py-2 rounded-lg font-bold transition-all flex items-center gap-2 ${
              boardFilter === 'prime'
                ? 'bg-yellow-500/20 text-yellow-400 border-2 border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border-2 border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            <Crown size={16} />
            PRIME
          </button>
        </div>

        <div className="flex items-center gap-2 mb-8">
          <button
            onClick={() => setTimeFilter('hall_of_fame')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              timeFilter === 'hall_of_fame'
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            🏆 Hall of Fame
          </button>
          <button
            onClick={() => setTimeFilter('all')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              timeFilter === 'all'
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            ⏱️ All Time
          </button>
          <button
            onClick={() => setTimeFilter('monthly')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              timeFilter === 'monthly'
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            📅 Monthly
          </button>
          <button
            onClick={() => setTimeFilter('yearly')}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              timeFilter === 'yearly'
                ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/50'
                : 'bg-slate-800/50 text-slate-400 border border-slate-700/50 hover:bg-slate-700/50'
            }`}
          >
            📊 Yearly
          </button>
        </div>

        {/* USER POSITION */}
        {profile && (
          <div className="mb-8">
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="text-yellow-400" size={20} />
                <h2 className="text-yellow-400 font-bold text-lg">Votre position actuelle</h2>
              </div>
              <p className="text-slate-400 text-sm">Statistiques et progression</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <GlassCard className="p-6 bg-gradient-to-br from-yellow-500/10 to-transparent border-yellow-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="text-yellow-400" size={20} />
                  <span className="text-slate-400 text-sm font-semibold">RANG</span>
                </div>
                <div className="text-yellow-400 text-4xl font-bold mb-1">
                  #{userRank || '-'}
                </div>
                <div className="text-slate-500 text-xs">sur {filteredMembers.length}</div>
              </GlassCard>

              <GlassCard className="p-6 bg-gradient-to-br from-emerald-500/10 to-transparent border-emerald-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="text-emerald-400" size={20} />
                  <span className="text-slate-400 text-sm font-semibold">POINTS</span>
                </div>
                <div className="text-emerald-400 text-4xl font-bold mb-1">
                  {profile.vt_points || 0}
                </div>
                <div className="text-slate-500 text-xs">PTS</div>
              </GlassCard>

              <GlassCard className="p-6 bg-gradient-to-br from-cyan-500/10 to-transparent border-cyan-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="text-cyan-400" size={20} />
                  <span className="text-slate-400 text-sm font-semibold">PRÉCISION</span>
                </div>
                <div className="text-cyan-400 text-4xl font-bold mb-1">
                  {calculatePrecision(profile)}%
                </div>
                <div className="text-slate-500 text-xs">
                  {profile.total_wins || 0}/{(profile.total_wins || 0) + (profile.total_losses || 0)}
                </div>
              </GlassCard>

              <GlassCard className="p-6 bg-gradient-to-br from-orange-500/10 to-transparent border-orange-500/30">
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="text-orange-400" size={20} />
                  <span className="text-slate-400 text-sm font-semibold">MEILLEURE SÉRIE</span>
                </div>
                <div className="text-orange-400 text-4xl font-bold mb-1">
                  {profile.best_streak || 0}
                </div>
                <div className="text-slate-500 text-xs">Prédictions</div>
              </GlassCard>
            </div>

            {userRank === 1 && (
              <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-2 border-yellow-500/50 rounded-lg p-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-yellow-500/20 rounded-full flex items-center justify-center">
                    <Trophy className="text-yellow-400" size={24} />
                  </div>
                  <div>
                    <h3 className="text-yellow-400 font-bold text-lg">
                      🏆 Champion actuel !
                    </h3>
                    <p className="text-slate-300 text-sm">Vous dominez le classement</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SEARCH & FILTERS */}
        <div className="flex items-center gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Rechercher un joueur..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-yellow-500/50"
            />
          </div>
          <label className="flex items-center gap-2 px-4 py-3 bg-slate-800/50 border border-slate-700/50 rounded-lg cursor-pointer hover:bg-slate-700/50 transition-all">
            <input
              type="checkbox"
              checked={activeOnly}
              onChange={(e) => setActiveOnly(e.target.checked)}
              className="w-4 h-4 rounded border-slate-600 text-yellow-500 focus:ring-yellow-500"
            />
            <span className="text-slate-300 text-sm font-semibold">
              Joueurs actifs uniquement
            </span>
          </label>
        </div>

        {/* LEADERBOARD */}
        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Chargement du classement...</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMembers.map((member, index) => {
              const isCurrentUser = member.id === profile?.id;
              const badges = getBadges(member);
              const precision = calculatePrecision(member);
              const totalPreds = (member.total_wins || 0) + (member.total_losses || 0);

              return (
                <button
                  key={member.id}
                  onClick={() => navigate(`/membre/${member.id}`)}
                  className={`w-full flex items-center gap-4 p-4 rounded-lg transition-all border-2 ${
                    isCurrentUser
                      ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/50'
                      : index === 0
                      ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30'
                      : 'bg-slate-800/50 border-slate-700/50 hover:bg-slate-700/50'
                  }`}
                >
                  {/* RANK */}
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center font-bold flex-shrink-0 ${
                      index === 0
                        ? 'bg-gradient-to-br from-yellow-500 to-orange-500 text-white'
                        : 'bg-slate-700/50 text-slate-400'
                    }`}
                  >
                    {index === 0 ? (
                      <Crown size={24} />
                    ) : (
                      <span className="text-lg">#{index + 1}</span>
                    )}
                  </div>

                  {/* AVATAR */}
                  <div className="relative flex-shrink-0">
                    <div className="w-14 h-14 bg-slate-700 rounded-full flex items-center justify-center overflow-hidden">
                      {member.avatar_url ? (
                        <img
                          src={member.avatar_url}
                          alt={member.display_name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-xl font-bold">
                          {member.display_name?.[0] || '?'}
                        </span>
                      )}
                    </div>
                    {member.role === 'founder' && (
                      <div className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center">
                        <Crown size={12} className="text-white" />
                      </div>
                    )}
                  </div>

                  {/* NAME & BADGES */}
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-white font-bold text-lg truncate">
                        {member.display_name}
                      </h3>
                      {badges.map((badge) => (
                        <span
                          key={badge.badge_key}
                          className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-bold rounded border border-yellow-500/30"
                          title={badge.display_name}
                        >
                          {getBadgeIcon(badge.badge_key)}
                        </span>
                      ))}
                      {isCurrentUser && (
                        <span className="px-2 py-1 bg-cyan-500/20 text-cyan-400 text-xs font-bold rounded border border-cyan-500/30">
                          VOUS
                        </span>
                      )}
                    </div>

                    {/* STATS */}
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-cyan-400 flex items-center gap-1">
                        <Target size={14} />
                        Précision: {precision}%
                      </span>
                      <span className="text-slate-400 flex items-center gap-1">
                        ⚔️ Prédictions: {totalPreds}
                      </span>
                      <span className="text-orange-400 flex items-center gap-1">
                        <Flame size={14} />
                        Record: {member.best_streak || 0}
                      </span>
                    </div>
                  </div>

                  {/* POINTS */}
                  <div className="text-right flex-shrink-0">
                    <div className="text-yellow-400 text-3xl font-bold">
                      {member.vt_points || 0}
                    </div>
                    <div className="text-slate-500 text-xs">VT</div>
                  </div>
                </button>
              );
            })}

            {filteredMembers.length === 0 && (
              <GlassCard className="p-12 text-center border border-slate-700/50">
                <Trophy size={48} className="mx-auto text-slate-600 mb-4" />
                <p className="text-slate-400 text-lg">Aucun joueur trouvé</p>
              </GlassCard>
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
