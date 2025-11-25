import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { Button } from '../components/ui/Button';
import { Sparkles, User, TrendingUp, Trophy, Crown, Lock } from 'lucide-react';
import { CreatorDashboard } from '../components/creator/CreatorDashboard';
import { CreatorFeed } from '../components/creator/CreatorFeed';
import { CreatorLeaderboard } from '../components/creator/CreatorLeaderboard';
import { useAuth, useHasBadge } from '../hooks/useAuth';

type CreatorTab = 'feed' | 'leaderboard' | 'dashboard';

export function CreatorPage() {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const hasPrimeBadge = useHasBadge('prime');
  const hasVipClub = useHasBadge('vipclub');
  const isAdmin = profile?.role === 'founder' || profile?.role === 'admin';
  const canManageMatches = hasPrimeBadge || hasVipClub || isAdmin;

  const [activeTab, setActiveTab] = useState<CreatorTab>('feed');

  const tabs = [
    { id: 'feed' as CreatorTab, label: 'Fil d\'Actualité', icon: TrendingUp },
    { id: 'leaderboard' as CreatorTab, label: 'Classement', icon: Trophy },
    { id: 'dashboard' as CreatorTab, label: 'Mon Dashboard', icon: User, requiresPrime: true },
  ];

  const handleTabChange = (tabId: CreatorTab) => {
    if (tabId === 'dashboard' && !canManageMatches) {
      alert('🔒 Badge PRIME requis pour accéder au Dashboard Créateur');
      navigate('/prime');
      return;
    }
    setActiveTab(tabId);
  };

  return (
    <PageLayout pageKey="creator">
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Sparkles className="text-white" size={28} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white">CREATOR SPACE</h1>
                <p className="text-slate-400">Pronostics exclusifs des créateurs</p>
              </div>
            </div>

            {!canManageMatches && (
              <Button
                onClick={() => navigate('/prime')}
                className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold"
              >
                <Crown size={18} />
                Devenir Créateur PRIME
              </Button>
            )}
          </div>
        </div>

        {/* TABS */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            const isLocked = tab.requiresPrime && !canManageMatches;

            return (
              <button
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : isLocked
                    ? 'bg-slate-800/50 text-slate-500 border border-slate-700'
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800 hover:text-white border border-slate-700'
                }`}
              >
                {isLocked ? <Lock size={18} /> : <Icon size={18} />}
                {tab.label}
                {isLocked && (
                  <span className="ml-1 px-2 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded-full">
                    PRIME
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* PRIME BANNER (only show if not PRIME and on dashboard tab attempt) */}
        {!canManageMatches && activeTab === 'feed' && (
          <div className="mb-6">
            <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-yellow-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <Crown className="text-yellow-400" size={28} />
                </div>
                <div className="flex-1">
                  <h3 className="text-yellow-400 font-bold text-lg mb-2">
                    Devenez Créateur PRIME
                  </h3>
                  <p className="text-slate-300 text-sm mb-3">
                    Créez vos propres prédictions, gérez votre dashboard et gagnez de la REP !
                  </p>
                  <Button
                    onClick={() => navigate('/prime')}
                    variant="secondary"
                    className="text-sm"
                  >
                    <Crown size={16} />
                    Découvrir PRIME
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB CONTENT */}
        {activeTab === 'feed' && <CreatorFeed />}
        {activeTab === 'leaderboard' && <CreatorLeaderboard />}
        {activeTab === 'dashboard' && canManageMatches && <CreatorDashboard />}
      </div>
    </PageLayout>
  );
}
