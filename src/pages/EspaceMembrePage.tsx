import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Avatar } from '../components/ui/Avatar';
import { Badge, Swords, Trophy, ShoppingBag, Target, Users, Star } from 'lucide-react';

export function EspaceMembrePage() {
  const { profile } = useAuth();
  const navigate = useNavigate();

  if (!profile) {
    return null;
  }

  const stats = [
    { label: 'Vault Points', value: profile.vt_points, icon: Star, color: 'text-yellow-400' },
    { label: 'Reputation', value: profile.rep_points, icon: Badge, color: 'text-blue-400' },
    { label: 'Victoires', value: profile.total_wins, icon: Trophy, color: 'text-emerald-400' },
    { label: 'Niveau', value: profile.level, icon: Target, color: 'text-cyan-400' },
  ];

  const quickLinks = [
    { label: 'Arène', path: '/arena', icon: Swords, color: 'from-red-500 to-orange-500' },
    { label: 'Classement', path: '/classement', icon: Trophy, color: 'from-yellow-500 to-amber-500' },
    { label: 'Shop', path: '/shop', icon: ShoppingBag, color: 'from-emerald-500 to-cyan-500' },
    { label: 'Membres', path: '/membres', icon: Users, color: 'from-blue-500 to-indigo-500' },
  ];

  return (
    <PageLayout pageKey="home">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Espace Membre</h1>
          <p className="text-slate-400">Bienvenue sur The Vault, {profile.display_name}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <GlassCard className="lg:col-span-1 p-6">
            <div className="flex flex-col items-center text-center">
              <Avatar
                src={profile.avatar_url}
                alt={profile.display_name}
                size="xl"
                isPrime={false}
              />
              <h2 className="text-2xl font-bold text-white mt-4 mb-1">
                {profile.display_name}
              </h2>
              <p className="text-emerald-400 font-medium mb-1">@{profile.username}</p>
              <p className="text-slate-500 text-sm capitalize">{profile.role}</p>

              {profile.bio && (
                <p className="text-slate-400 text-sm mt-4 px-4">{profile.bio}</p>
              )}

              {profile.referral_code && (
                <div className="mt-6 w-full">
                  <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
                    <p className="text-xs text-slate-400 mb-1">Code de parrainage</p>
                    <p className="text-yellow-400 font-bold text-lg tracking-wider">
                      {profile.referral_code.toUpperCase()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>

          <div className="lg:col-span-2 grid grid-cols-2 gap-4">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <GlassCard key={stat.label} className="p-6">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 bg-slate-800/50 rounded-lg ${stat.color}`}>
                      <Icon size={24} />
                    </div>
                    <div>
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                      <p className="text-sm text-slate-400">{stat.label}</p>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Accès rapide</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <button
                  key={link.path}
                  onClick={() => navigate(link.path)}
                  className="group relative overflow-hidden rounded-xl p-6 bg-slate-800/30 border border-slate-700/50 hover:border-slate-600 transition-all hover:scale-105"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${link.color} opacity-0 group-hover:opacity-10 transition-opacity`} />
                  <div className="relative">
                    <Icon size={32} className="text-white mb-3 mx-auto" />
                    <p className="text-white font-bold text-center">{link.label}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {profile.current_streak > 0 && (
          <GlassCard className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">Série en cours 🔥</h3>
                <p className="text-slate-400">Continue comme ça !</p>
              </div>
              <div className="text-right">
                <p className="text-4xl font-bold text-orange-400">{profile.current_streak}</p>
                <p className="text-sm text-slate-400">pronos gagnants</p>
              </div>
            </div>
          </GlassCard>
        )}
      </div>
    </PageLayout>
  );
}
