import { PageLayout } from "../layout/PageLayout";
import { GlassCard } from "../components/ui/GlassCard";
import { ProfileBanner } from "../components/ui/ProfileBanner";
import { BannerSelector } from "../components/profile/BannerSelector";
import { Trophy, Zap, Flame, Target, Award, Swords, Users, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";

export function ProfilPage() {
  const { profile } = useAuth();
  const [activeBanner, setActiveBanner] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadBanner = async () => {
      if (profile?.active_banner_id) {
        const { data } = await supabase
          .from('profile_banners')
          .select('image_url')
          .eq('id', profile.active_banner_id)
          .maybeSingle();

        if (data) {
          setActiveBanner(data.image_url);
        }
      }
      setLoading(false);
    };
    loadBanner();
  }, [profile?.active_banner_id]);

  if (!profile) {
    return null;
  }

  const winRate = profile.total_wins + profile.total_losses > 0
    ? Math.round((profile.total_wins / (profile.total_wins + profile.total_losses)) * 100)
    : 0;

  const stats = [
    { label: "Winrate", value: `${winRate}%`, icon: Target, color: "text-emerald-400" },
    { label: "Victoires", value: profile.total_wins, icon: Trophy, color: "text-yellow-400" },
    { label: "Série actuelle", value: profile.current_streak, icon: Flame, color: "text-orange-400" },
    { label: "Meilleure série", value: profile.best_streak, icon: Zap, color: "text-cyan-400" },
  ];

  return (
    <PageLayout pageKey="profil">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <ProfileBanner
          bannerUrl={activeBanner}
          username={profile.display_name}
          className="mb-6"
        />

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            {profile.display_name}
          </h1>
          <p className="text-emerald-400 font-medium text-lg">@{profile.username}</p>
          {profile.bio && (
            <p className="text-slate-400 mt-2">{profile.bio}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <GlassCard key={stat.label} className="p-4">
                <div className="flex items-center gap-3">
                  <Icon className={stat.color} size={24} />
                  <div>
                    <div className="text-slate-400 text-sm">{stat.label}</div>
                    <div className="text-white text-xl font-bold">{stat.value}</div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>

        <GlassCard className="p-6 mb-6 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border-2 border-cyan-500/30">
          <h2 className="text-xl font-bold text-white mb-4">Profil du membre</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-slate-900/50 rounded-lg">
              <div className="text-cyan-400 font-bold text-sm mb-1">POINTS VT</div>
              <div className="text-white text-3xl font-bold">{profile.vt_points}</div>
              <div className="text-slate-400 text-xs mt-1">Compétition</div>
            </div>
            <div className="text-center p-4 bg-slate-900/50 rounded-lg">
              <div className="text-emerald-400 font-bold text-sm mb-1">WINRATE</div>
              <div className="text-white text-3xl font-bold">{winRate}%</div>
              <div className="text-slate-400 text-xs mt-1">Taux de réussite</div>
            </div>
            <div className="text-center p-4 bg-slate-900/50 rounded-lg">
              <div className="text-orange-400 font-bold text-sm mb-1">MEILLEURE SÉRIE</div>
              <div className="text-white text-3xl font-bold">{profile.best_streak}</div>
              <div className="text-slate-400 text-xs mt-1">Pronos gagnants</div>
            </div>
          </div>
        </GlassCard>

        <BannerSelector />

        <GlassCard className="p-6 mb-6 mt-6 bg-gradient-to-r from-cyan-500/10 to-emerald-500/10 border-2 border-cyan-500/30">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-cyan-500/20 rounded-lg flex items-center justify-center">
                  <Swords className="text-cyan-400" size={20} />
                </div>
                <div>
                  <h3 className="text-cyan-400 font-bold text-lg">VT Points</h3>
                  <p className="text-slate-400 text-sm">Compétition & Classement</p>
                </div>
                <div className="ml-auto text-cyan-400 text-2xl font-bold">
                  {profile.vt_points}
                </div>
              </div>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>Gagné par prédictions réussies</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>Pour grimper au classement</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">•</span>
                  <span>Compétition entre joueurs</span>
                </li>
              </ul>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                  <Sparkles className="text-emerald-400" size={20} />
                </div>
                <div>
                  <h3 className="text-emerald-400 font-bold text-lg">REP Points</h3>
                  <p className="text-slate-400 text-sm">Reputation & Social</p>
                </div>
                <div className="ml-auto text-emerald-400 text-2xl font-bold">
                  {profile.rep_points}
                </div>
              </div>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Gagné par missions sociales</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Pour acheter des cosmétiques</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-emerald-400">•</span>
                  <span>Activités communautaires</span>
                </li>
              </ul>
            </div>
          </div>
        </GlassCard>

        {profile.user_badges && profile.user_badges.length > 0 && (
          <GlassCard className="p-6 mb-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Award className="text-yellow-400" size={24} />
              Mes badges ({profile.user_badges.length})
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {profile.user_badges.map((ub) => {
                const badge = ub.badge_definitions;
                const rarityColors = {
                  common: "border-slate-600 bg-slate-800/50",
                  rare: "border-cyan-500 bg-cyan-500/10",
                  epic: "border-purple-500 bg-purple-500/10",
                  legendary: "border-yellow-500 bg-yellow-500/10",
                };

                return (
                  <div
                    key={ub.badge_id}
                    className={`border-2 rounded-lg p-4 ${rarityColors[badge.rarity as keyof typeof rarityColors] || rarityColors.common}`}
                  >
                    {badge.icon && <div className="text-3xl mb-2">{badge.icon}</div>}
                    <div className="text-white font-semibold text-sm mb-1">
                      {badge.display_name}
                    </div>
                    <div className="text-slate-400 text-xs">{badge.description}</div>
                    <div className="text-xs opacity-60 mt-2">
                      {new Date(ub.granted_at).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        )}

        {profile.referral_code && (
          <GlassCard className="p-6 mb-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                  <Users className="text-white" size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Affiliation</h2>
                  <p className="text-slate-400 text-sm">Partage et gagne des REP</p>
                </div>
              </div>
              <Link to="/affiliation">
                <button className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold flex items-center gap-2 hover:opacity-90 transition-opacity">
                  Dashboard
                  <ArrowRight size={16} />
                </button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">REP Gagnés</div>
                <div className="text-emerald-400 text-xl font-bold">
                  {profile.total_referral_earnings || 0}
                </div>
              </div>
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">Ton Code</div>
                <div className="text-white text-lg font-mono font-bold">
                  {profile.referral_code.toUpperCase()}
                </div>
              </div>
              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3">
                <div className="text-slate-400 text-xs mb-1">Commission</div>
                <div className="text-yellow-400 text-xl font-bold">
                  50 REP
                </div>
              </div>
            </div>

            <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-3">
              <div className="text-slate-400 text-xs mb-2">Ton lien de parrainage</div>
              <div className="flex items-center gap-2">
                <code className="flex-1 text-purple-400 text-sm truncate">
                  {window.location.origin}?ref={profile.referral_code}
                </code>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}?ref=${profile.referral_code}`);
                    alert('✅ Lien copié !');
                  }}
                  className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded text-xs font-semibold hover:bg-purple-500/30 transition-colors"
                >
                  Copier
                </button>
              </div>
            </div>
          </GlassCard>
        )}
      </div>
    </PageLayout>
  );
}
