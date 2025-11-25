import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { SignatureHeader } from '../components/SignatureHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { Avatar } from '../components/ui/Avatar';
import { Users, Search, Crown, Trophy, Target } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function MembresPage() {
  const navigate = useNavigate();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'prime'>('all');

  useEffect(() => {
    loadMembers();
  }, []);

  const loadMembers = async () => {
    setLoading(true);

    const { data: profilesData } = await supabase
      .from('profiles')
      .select(`
        *,
        badges:user_badges!user_badges_user_id_fkey(
          badge:badge_definitions(*)
        )
      `)
      .order('created_at', { ascending: false });

    if (profilesData) {
      setMembers(profilesData);
    }

    setLoading(false);
  };

  const hasPrimeBadge = (member: any) => {
    return member.badges?.some((ub: any) =>
      ub.badge?.badge_key === 'prime' || ub.badge?.can_access_prime === true
    );
  };

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.username?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = filter === 'all' || (filter === 'prime' && hasPrimeBadge(member));

    return matchesSearch && matchesFilter;
  });

  const handleMemberClick = (memberId: string) => {
    navigate(`/membre/${memberId}`);
  };

  return (
    <PageLayout pageKey="membres">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="simple"
          subtitle="Communauté du Vault"
          showStats
          stats={[
            { label: 'Membres', value: members.length },
            { label: 'PRIME', value: members.filter(hasPrimeBadge).length },
          ]}
        />

        <GlassCard className="p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Rechercher un membre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setFilter('all')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  filter === 'all'
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Users size={14} className="inline mr-2" />
                Tous
              </button>
              <button
                onClick={() => setFilter('prime')}
                className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                  filter === 'prime'
                    ? 'bg-yellow-500 text-white'
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                <Crown size={14} className="inline mr-2" />
                PRIME
              </button>
            </div>
          </div>
        </GlassCard>

        {loading ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Chargement des membres...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMembers.length === 0 ? (
              <div className="col-span-full">
                <GlassCard className="p-8 text-center">
                  <p className="text-slate-400">Aucun membre trouvé</p>
                </GlassCard>
              </div>
            ) : (
              filteredMembers.map((member) => {
                const isPrime = hasPrimeBadge(member);
                const mainBadges = member.badges
                  ?.map((ub: any) => ub.badge)
                  .filter((b: any) => b)
                  .slice(0, 3);

                return (
                  <GlassCard
                    key={member.id}
                    className="p-6 cursor-pointer transform transition-all hover:scale-105"
                    hover
                    onClick={() => handleMemberClick(member.id)}
                  >
                    <div className="flex items-start gap-4 mb-4">
                      <Avatar
                        src={member.avatar_url}
                        alt={member.display_name}
                        size="lg"
                        isPrime={isPrime}
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-bold truncate text-lg">
                          {member.display_name}
                        </h3>
                        <p className="text-slate-400 text-sm">@{member.username}</p>
                        {member.role === 'founder' && (
                          <span className="inline-block mt-1 px-2 py-1 rounded bg-yellow-500/20 text-yellow-400 text-xs font-bold">
                            👑 FONDATEUR
                          </span>
                        )}
                        {member.role === 'admin' && (
                          <span className="inline-block mt-1 px-2 py-1 rounded bg-red-500/20 text-red-400 text-xs font-bold">
                            🛡️ ADMIN
                          </span>
                        )}
                      </div>
                    </div>

                    {mainBadges && mainBadges.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {mainBadges.map((badge: any) => (
                          <span
                            key={badge.id}
                            className="text-xs px-2 py-1 rounded-full border"
                            style={{
                              color: badge.color_hex,
                              borderColor: badge.color_hex + '40',
                              backgroundColor: badge.color_hex + '10',
                            }}
                          >
                            {badge.icon} {badge.display_name}
                          </span>
                        ))}
                      </div>
                    )}

                    {member.bio && (
                      <p className="text-slate-300 text-sm mb-3 line-clamp-2">{member.bio}</p>
                    )}

                    <div className="grid grid-cols-3 gap-3">
                      <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-emerald-400 font-bold text-lg">
                          {member.vt_points || 0}
                        </div>
                        <div className="text-slate-500 text-xs">VT Points</div>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-cyan-400 font-bold text-lg">
                          {member.total_wins || 0}
                        </div>
                        <div className="text-slate-500 text-xs">Victoires</div>
                      </div>
                      <div className="bg-slate-800/50 rounded-lg p-2 text-center">
                        <div className="text-yellow-400 font-bold text-lg">
                          {member.current_streak || 0}
                        </div>
                        <div className="text-slate-500 text-xs">Série</div>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-slate-700 text-center">
                      <p className="text-slate-500 text-xs">
                        Membre depuis {new Date(member.created_at).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
