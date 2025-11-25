import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Trophy, Crown, TrendingUp, CheckCircle, Flame } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth, useHasBadge } from '../hooks/useAuth';

export function ArenaPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const hasPrime = useHasBadge('prime');
  const hasVipClub = useHasBadge('vipclub');

  const [matches, setMatches] = useState<any[]>([]);
  const [myPredictions, setMyPredictions] = useState<any[]>([]);
  const [allPredictions, setAllPredictions] = useState<any[]>([]);
  const [topMembers, setTopMembers] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSport, setSelectedSport] = useState<string>('all');

  const sportsList = [
    { key: 'all', label: 'All Sports', icon: '🔥' },
    { key: 'Tennis', label: 'Tennis', icon: '🎾' },
    { key: 'Basketball', label: 'NBA', icon: '🏀' },
    { key: 'Esport', label: 'Esport', icon: '🎮' },
    { key: 'Football', label: 'Football', icon: '⚽' },
  ];

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    setLoading(true);

    const { data: matchesData } = await supabase
      .from('matches')
      .select('*')
      .neq('status', 'finished')
      .order('start_time', { ascending: true });

    if (matchesData) {
      setMatches(matchesData);
    }

    const { data: predictionsData } = await supabase
      .from('predictions')
      .select('*')
      .eq('user_id', user.id);

    if (predictionsData) {
      setMyPredictions(predictionsData);
    }

    const { data: allPreds } = await supabase.from('predictions').select('*');
    if (allPreds) {
      setAllPredictions(allPreds);
    }

    const { data: topMembersData } = await supabase
      .from('profiles')
      .select(`
        *,
        badges:user_badges!user_badges_user_id_fkey(
          badge:badge_definitions(*)
        )
      `)
      .order('vt_points', { ascending: false })
      .limit(10);

    if (topMembersData) {
      setTopMembers(
        topMembersData.filter((m) =>
          m.badges?.some((ub: any) => ub.badge?.badge_key === 'prime')
        )
      );
    }

    const { data: leaderboardData } = await supabase
      .from('profiles')
      .select(`
        *,
        badges:user_badges!user_badges_user_id_fkey(
          badge:badge_definitions(*)
        )
      `)
      .order('vt_points', { ascending: false })
      .limit(8);

    if (leaderboardData) {
      setLeaderboard(leaderboardData);
    }

    setLoading(false);
  };

  const handlePrediction = async (matchId: string, choice: 'home' | 'away' | 'draw') => {
    if (!user) return;

    const existingPrediction = myPredictions.find((p) => p.match_id === matchId);
    if (existingPrediction) return;

    const { error } = await supabase.from('predictions').insert([
      {
        user_id: user.id,
        match_id: matchId,
        choice,
        status: 'pending',
        vt_delta: 0,
      },
    ]);

    if (!error) {
      loadData();
    }
  };

  const hasPrediction = (matchId: string) => {
    return myPredictions.some((p) => p.match_id === matchId);
  };

  const getPrediction = (matchId: string) => {
    return myPredictions.find((p) => p.match_id === matchId);
  };

  const getCommunityVotes = (matchId: string) => {
    const matchPreds = allPredictions.filter((p) => p.match_id === matchId);
    const total = matchPreds.length;
    if (total === 0) return { home: 0, draw: 0, away: 0, total: 0 };

    const homeVotes = matchPreds.filter((p) => p.choice === 'home').length;
    const drawVotes = matchPreds.filter((p) => p.choice === 'draw').length;
    const awayVotes = matchPreds.filter((p) => p.choice === 'away').length;

    return {
      home: Math.round((homeVotes / total) * 100),
      draw: Math.round((drawVotes / total) * 100),
      away: Math.round((awayVotes / total) * 100),
      total,
    };
  };

  const filteredMatches = matches.filter((match) => {
    if (selectedSport === 'all') return true;
    return match.sport === selectedSport;
  });

  const getSportCount = (sport: string) => {
    if (sport === 'all') return matches.length;
    return matches.filter((m) => m.sport === sport).length;
  };

  const getSportIcon = (sport: string) => {
    const icons: Record<string, string> = {
      Tennis: '🎾',
      Basketball: '🏀',
      Esport: '🎮',
      Football: '⚽',
    };
    return icons[sport] || '🏆';
  };

  const getBadges = (member: any) => {
    if (!member.badges) return [];
    return member.badges
      .map((ub: any) => ub.badge)
      .filter((b: any) => b && b.badge_key !== 'lvl_1');
  };

  return (
    <PageLayout pageKey="arena">
      <div className="max-w-[1600px] mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_380px] gap-6">
          {/* LEFT SIDEBAR - FILTERS */}
          <div className="space-y-4">
            <div className="bg-gradient-to-b from-yellow-500/10 to-transparent border border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-yellow-500/20 rounded flex items-center justify-center">
                  <span className="text-yellow-400 text-sm">⚡</span>
                </div>
                <h3 className="text-yellow-400 font-bold uppercase text-sm tracking-wider">
                  Filter by Sport
                </h3>
              </div>

              <div className="space-y-2">
                {sportsList.map((sport) => {
                  const count = getSportCount(sport.key);
                  return (
                    <button
                      key={sport.key}
                      onClick={() => setSelectedSport(sport.key)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                        selectedSport === sport.key
                          ? 'bg-yellow-500/20 border border-yellow-500/50 text-white'
                          : 'bg-slate-800/50 border border-slate-700/50 text-slate-400 hover:bg-slate-700/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{sport.icon}</span>
                        <span className="font-semibold">{sport.label}</span>
                      </div>
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          selectedSport === sport.key
                            ? 'bg-yellow-500 text-black'
                            : 'bg-slate-700 text-slate-400'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* CENTER - MATCHES */}
          <div className="space-y-6">
            {/* RULES BANNER */}
            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-2 border-yellow-500/30 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-yellow-400 text-lg">⚠️</span>
                </div>
                <div>
                  <h3 className="text-yellow-400 font-bold text-lg mb-1">RÈGLES DU JEU</h3>
                  <p className="text-slate-300 text-sm">
                    Prédis le vainqueur et grimpe au classement !
                  </p>
                  <div className="flex items-center gap-4 mt-3 text-sm">
                    <span className="text-green-400 font-bold flex items-center gap-1">
                      <CheckCircle size={16} /> +10 correct
                    </span>
                    <span className="text-orange-400 font-bold flex items-center gap-1">
                      <Flame size={16} /> +5 streak (3)
                    </span>
                    <span className="text-red-400 font-bold flex items-center gap-1">
                      ❌ -2 incorrect
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* MATCHES LIST */}
            {loading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-400">Chargement des matchs...</p>
              </div>
            ) : filteredMatches.length === 0 ? (
              <GlassCard className="p-12 text-center border border-slate-700/50">
                <Trophy size={48} className="mx-auto text-slate-600 mb-4" />
                <p className="text-slate-400 text-lg">Aucun match disponible</p>
              </GlassCard>
            ) : (
              filteredMatches.map((match) => {
                const userPred = getPrediction(match.id);
                const voted = hasPrediction(match.id);
                const votes = getCommunityVotes(match.id);
                const isPrimeOnly = match.is_prime_exclusive && !hasPrime;

                return (
                  <div
                    key={match.id}
                    className="bg-gradient-to-b from-slate-800/80 to-slate-900/80 border-2 border-yellow-500/30 rounded-lg p-6 relative"
                  >
                    {match.is_hot && (
                      <span className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-orange-500 to-red-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                        <Flame size={12} /> HOT
                      </span>
                    )}

                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-xs font-bold flex items-center gap-1 border border-green-500/30">
                        {getSportIcon(match.sport)} {match.sport.toUpperCase()}
                      </span>
                      <span className="text-slate-400 text-sm">
                        {match.home_team} Vs {match.away_team}
                      </span>
                      {match.competition && (
                        <span className="text-slate-500 text-xs">({match.competition})</span>
                      )}
                      <span className="text-yellow-400 text-sm ml-auto">
                        ⚔️ {votes.total}
                      </span>
                    </div>

                    <div className="text-slate-400 text-sm mb-3">
                      📅{' '}
                      {new Date(match.start_time).toLocaleString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · <span className="text-green-400">OPEN</span>
                    </div>

                    {votes.total > 0 && (
                      <div className="text-slate-400 text-xs mb-3">
                        👥 La communauté vote à {Math.max(votes.home, votes.draw, votes.away)}%
                        pour{' '}
                        {votes.away > votes.home && votes.away > votes.draw
                          ? match.away_team
                          : votes.home > votes.draw
                          ? match.home_team
                          : 'Draw'}
                      </div>
                    )}

                    {voted && (
                      <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                        <div className="text-yellow-400 text-sm font-bold flex items-center gap-2">
                          <CheckCircle size={16} /> ✓ Voté
                        </div>
                      </div>
                    )}

                    {!isPrimeOnly && !voted ? (
                      <div className="grid grid-cols-3 gap-3">
                        <button
                          onClick={() => handlePrediction(match.id, 'home')}
                          className="bg-gradient-to-b from-green-600 to-green-800 hover:from-green-700 hover:to-green-900 border-2 border-green-500/50 rounded-lg p-6 transition-all group"
                        >
                          <div className="text-white text-3xl font-bold mb-2">1</div>
                          <div className="text-white text-sm mb-1">{match.home_team}</div>
                          <div className="text-white/70 text-3xl font-bold">{votes.home}%</div>
                        </button>

                        {match.match_type === '3way' && (
                          <button
                            onClick={() => handlePrediction(match.id, 'draw')}
                            className="bg-gradient-to-b from-slate-600 to-slate-800 hover:from-slate-700 hover:to-slate-900 border-2 border-slate-500/50 rounded-lg p-6 transition-all"
                          >
                            <div className="text-white text-3xl font-bold mb-2">X</div>
                            <div className="text-white text-sm mb-1">Draw</div>
                            <div className="text-white/70 text-3xl font-bold">{votes.draw}%</div>
                          </button>
                        )}

                        <button
                          onClick={() => handlePrediction(match.id, 'away')}
                          className={`bg-gradient-to-b from-yellow-600 to-yellow-800 hover:from-yellow-700 hover:to-yellow-900 border-2 border-yellow-500/50 rounded-lg p-6 transition-all ${
                            match.match_type === '2way' ? 'col-span-2' : ''
                          }`}
                        >
                          <div className="text-white text-3xl font-bold mb-2">2</div>
                          <div className="text-white text-sm mb-1">{match.away_team}</div>
                          <div className="text-white/70 text-3xl font-bold">{votes.away}%</div>
                        </button>
                      </div>
                    ) : isPrimeOnly ? (
                      <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-2 border-yellow-500/50 rounded-lg p-6 text-center">
                        <Crown className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                        <div className="text-yellow-400 font-bold mb-1">BADGE PRIME REQUIS</div>
                        <button
                          onClick={() => navigate('/prime')}
                          className="mt-3 px-6 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold rounded-lg transition-all"
                        >
                          <Crown size={16} className="inline mr-2" />
                          Devenir PRIME
                        </button>
                      </div>
                    ) : null}

                    {!hasVipClub && (
                      <div className="mt-4 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-2 border-yellow-500/50 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-yellow-400 font-bold text-sm mb-1">
                              🔒 Analyses & Stats avancées 👑
                            </div>
                            <div className="text-slate-400 text-xs">
                              <Crown size={12} className="inline mr-1" />
                              BADGE VIP REQUIS
                            </div>
                          </div>
                          <button
                            onClick={() => navigate('/prime')}
                            className="px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white text-sm font-bold rounded-lg transition-all"
                          >
                            Devenir VIP
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* RIGHT SIDEBAR */}
          <div className="space-y-6">
            {/* TOP 5 PRIME */}
            <div className="bg-gradient-to-b from-slate-800/80 to-slate-900/80 border-2 border-yellow-500/30 rounded-lg p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Crown className="text-yellow-400" size={20} />
                  <h3 className="text-yellow-400 font-bold uppercase text-sm">
                    TOP 5 PRIME
                  </h3>
                </div>
                <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 text-xs font-bold rounded">
                  {topMembers.length} PRIME Members
                </span>
              </div>

              <div className="space-y-3">
                {topMembers.slice(0, 5).map((member, index) => (
                  <button
                    key={member.id}
                    onClick={() => navigate(`/membre/${member.id}`)}
                    className="w-full flex items-center gap-3 p-3 bg-slate-800/50 hover:bg-slate-700/50 border border-slate-700/50 rounded-lg transition-all"
                  >
                    <div className="w-8 h-8 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0 text-yellow-400 font-bold">
                      {index + 1}
                    </div>
                    <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                      {member.avatar_url ? (
                        <img
                          src={member.avatar_url}
                          alt={member.display_name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-white text-lg">
                          {member.display_name?.[0] || '?'}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="text-white font-bold text-sm truncate flex items-center gap-1">
                        {member.display_name}
                        {member.role === 'founder' && (
                          <Crown size={12} className="text-yellow-400" />
                        )}
                      </div>
                    </div>
                    <div className="text-yellow-400 font-bold text-sm flex items-center gap-1">
                      <Trophy size={14} />
                      {member.vt_points} VT
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => navigate('/membres?filter=prime')}
                className="w-full mt-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/50 text-yellow-400 font-bold rounded-lg transition-all"
              >
                View Full PRIME Leaderboard →
              </button>
            </div>

            {/* CLASSEMENT */}
            <div className="bg-gradient-to-b from-slate-800/80 to-slate-900/80 border-2 border-yellow-500/30 rounded-lg p-5">
              <div className="flex items-center gap-2 mb-4">
                <Trophy className="text-yellow-400" size={20} />
                <h3 className="text-yellow-400 font-bold uppercase text-sm">CLASSEMENT</h3>
              </div>

              <div className="space-y-2">
                {leaderboard.map((member, index) => {
                  const isCurrentUser = member.id === profile?.id;

                  return (
                    <button
                      key={member.id}
                      onClick={() => navigate(`/membre/${member.id}`)}
                      className={`w-full flex items-center gap-3 p-3 border rounded-lg transition-all ${
                        isCurrentUser
                          ? 'bg-yellow-500/20 border-yellow-500/50'
                          : index === 0
                          ? 'bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30'
                          : 'bg-slate-800/50 hover:bg-slate-700/50 border-slate-700/50'
                      }`}
                    >
                      <div
                        className={`w-6 h-6 flex items-center justify-center flex-shrink-0 font-bold text-sm ${
                          index === 0 ? 'text-yellow-400 text-lg' : 'text-slate-400'
                        }`}
                      >
                        {index === 0 ? '👑' : `#${index + 1}`}
                      </div>
                      <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                        {member.avatar_url ? (
                          <img
                            src={member.avatar_url}
                            alt={member.display_name}
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <span className="text-white text-sm">
                            {member.display_name?.[0] || '?'}
                          </span>
                        )}
                      </div>
                      <div className="flex-1 text-left min-w-0">
                        <div className="text-white font-bold text-sm truncate">
                          {member.display_name}
                        </div>
                        <div className="text-slate-400 text-xs">
                          {member.total_wins + member.total_losses} pronostics
                        </div>
                      </div>
                      <div className="flex flex-col items-end">
                        <div className="text-yellow-400 font-bold text-sm">
                          {member.vt_points}
                        </div>
                        <div className="text-slate-500 text-xs">VT</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => navigate('/classement')}
                className="w-full mt-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/50 text-yellow-400 font-bold rounded-lg transition-all"
              >
                Voir le classement complet
              </button>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
