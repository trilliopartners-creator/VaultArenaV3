import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { SignatureHeader } from '../components/SignatureHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { ProfileBanner } from '../components/ui/ProfileBanner';
import { VaultEvolution } from '../components/profile/VaultEvolution';
import { Trophy, Target, Flame, Zap, ArrowLeft, Calendar, Award } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function MemberProfilePage() {
  const { memberId } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState<any>(null);
  const [activeBanner, setActiveBanner] = useState<string | null>(null);
  const [badges, setBadges] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (memberId) {
      loadMemberData();
    }
  }, [memberId]);

  const loadMemberData = async () => {
    setLoading(true);

    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', memberId)
      .single();

    if (profileData) {
      setMember(profileData);

      if (profileData.active_banner_id) {
        const { data: bannerData } = await supabase
          .from('profile_banners')
          .select('image_url')
          .eq('id', profileData.active_banner_id)
          .maybeSingle();

        if (bannerData) {
          setActiveBanner(bannerData.image_url);
        }
      }
    }

    const { data: badgesData } = await supabase
      .from('user_badges')
      .select(`
        *,
        badge:badge_definitions(*)
      `)
      .eq('user_id', memberId);

    if (badgesData) {
      setBadges(badgesData.map((ub: any) => ub.badge).filter((b: any) => b));
    }

    const { data: predictionsData } = await supabase
      .from('predictions')
      .select(`
        *,
        match:matches(*)
      `)
      .eq('user_id', memberId)
      .order('created_at', { ascending: false })
      .limit(10);

    if (predictionsData) {
      setPredictions(predictionsData);
    }

    setLoading(false);
  };

  const calculateWinRate = () => {
    if (!member) return 0;
    const total = member.total_wins + member.total_losses;
    if (total === 0) return 0;
    return Math.round((member.total_wins / total) * 100);
  };

  if (loading) {
    return (
      <PageLayout pageKey="membres">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-slate-400">Chargement du profil...</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  if (!member) {
    return (
      <PageLayout pageKey="membres">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <GlassCard className="p-8 text-center">
            <p className="text-slate-400">Membre introuvable</p>
            <Button onClick={() => navigate('/membres')} className="mt-4">
              Retour aux membres
            </Button>
          </GlassCard>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout pageKey="membres">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProfileBanner
          bannerUrl={activeBanner}
          username={member.username}
          className="mb-6"
        />

        <Button
          onClick={() => navigate('/membres')}
          variant="ghost"
          className="mb-4"
        >
          <ArrowLeft size={20} className="mr-2" />
          Retour aux membres
        </Button>

        <SignatureHeader
          variant="profil"
          subtitle={`Profil de ${member.display_name}`}
          showStats
          stats={[
            { label: 'VT Points', value: member.vt_points || 0 },
            { label: 'Winrate', value: `${calculateWinRate()}%` },
            { label: 'Série', value: member.current_streak || 0 },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <GlassCard className="p-6 lg:col-span-1">
            <div className="text-center mb-6">
              <Avatar
                src={member.avatar_url}
                alt={member.display_name}
                size="xl"
                isPrime={badges.some((b) => b.badge_key === 'prime')}
                className="mx-auto mb-4"
              />
              <h2 className="text-2xl font-bold text-white mb-1">{member.display_name}</h2>
              <p className="text-slate-400 mb-2">@{member.username}</p>
              {member.role === 'founder' && (
                <span className="inline-block px-3 py-1 rounded bg-yellow-500/20 text-yellow-400 text-sm font-bold">
                  👑 FONDATEUR
                </span>
              )}
              {member.role === 'admin' && (
                <span className="inline-block px-3 py-1 rounded bg-red-500/20 text-red-400 text-sm font-bold">
                  🛡️ ADMIN
                </span>
              )}
            </div>

            {member.country && (
              <div className="mb-4 text-center">
                <p className="text-slate-500 text-sm">{member.country}</p>
              </div>
            )}

            {member.bio && (
              <div className="mb-4">
                <h3 className="text-white font-bold mb-2">Bio</h3>
                <p className="text-slate-300 text-sm">{member.bio}</p>
              </div>
            )}

            <div className="border-t border-slate-700 pt-4">
              <div className="flex items-center gap-2 text-slate-400 text-sm">
                <Calendar size={16} />
                Membre depuis {new Date(member.created_at).toLocaleDateString('fr-FR')}
              </div>
            </div>
          </GlassCard>

          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <Target className="text-emerald-400" size={24} />
                  <div>
                    <div className="text-slate-400 text-sm">Winrate</div>
                    <div className="text-white text-xl font-bold">{calculateWinRate()}%</div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <Trophy className="text-yellow-400" size={24} />
                  <div>
                    <div className="text-slate-400 text-sm">Victoires</div>
                    <div className="text-white text-xl font-bold">{member.total_wins || 0}</div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <Flame className="text-orange-400" size={24} />
                  <div>
                    <div className="text-slate-400 text-sm">Série</div>
                    <div className="text-white text-xl font-bold">{member.current_streak || 0}</div>
                  </div>
                </div>
              </GlassCard>

              <GlassCard className="p-4">
                <div className="flex items-center gap-3">
                  <Zap className="text-cyan-400" size={24} />
                  <div>
                    <div className="text-slate-400 text-sm">Record</div>
                    <div className="text-white text-xl font-bold">{member.best_streak || 0}</div>
                  </div>
                </div>
              </GlassCard>
            </div>

            {badges.length > 0 && (
              <GlassCard className="p-6">
                <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                  <Award className="text-yellow-400" size={24} />
                  Badges ({badges.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {badges.map((badge) => (
                    <span
                      key={badge.id}
                      className="px-3 py-2 rounded-lg border font-semibold text-sm"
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
              </GlassCard>
            )}

            <GlassCard className="p-6">
              <h3 className="text-xl font-bold text-white mb-4">Points</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-emerald-500/20 to-emerald-500/5 rounded-lg p-4 text-center border border-emerald-500/20">
                  <div className="text-emerald-400 text-3xl font-bold mb-1">
                    {member.vt_points || 0}
                  </div>
                  <div className="text-slate-400 text-sm">VT Points</div>
                </div>
                <div className="bg-gradient-to-br from-cyan-500/20 to-cyan-500/5 rounded-lg p-4 text-center border border-cyan-500/20">
                  <div className="text-cyan-400 text-3xl font-bold mb-1">
                    {member.rep_points || 0}
                  </div>
                  <div className="text-slate-400 text-sm">REP Points</div>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-500/5 rounded-lg p-4 text-center border border-yellow-500/20">
                  <div className="text-yellow-400 text-3xl font-bold mb-1">
                    {member.vp_points || 0}
                  </div>
                  <div className="text-slate-400 text-sm">VP Points</div>
                </div>
              </div>
            </GlassCard>

            <VaultEvolution
              userId={member.id}
              hasCreatorBadge={badges.some((b) => b.badge_key === 'creator')}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
