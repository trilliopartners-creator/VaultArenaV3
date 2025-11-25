import React, { useState } from 'react';
import { Zap, X, Trophy, Users, Target, Sparkles, TrendingUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function QuickActionsPanel() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const isAdmin = profile?.role === 'admin' || profile?.role === 'founder';

  if (!isAdmin) return null;

  const quickActions = [
    {
      icon: Trophy,
      label: 'Créer Match',
      color: 'text-yellow-400',
      bg: 'bg-yellow-500/20',
      action: () => {
        navigate('/admin');
        setTimeout(() => {
          const matchBtn = document.querySelector('[data-action="create-match"]');
          if (matchBtn) (matchBtn as HTMLElement).click();
        }, 100);
      }
    },
    {
      icon: Sparkles,
      label: 'Valider Créateurs',
      color: 'text-purple-400',
      bg: 'bg-purple-500/20',
      action: () => navigate('/admin?tab=creator_validation')
    },
    {
      icon: Users,
      label: 'Gérer Users',
      color: 'text-cyan-400',
      bg: 'bg-cyan-500/20',
      action: () => navigate('/admin?tab=users')
    },
    {
      icon: Target,
      label: 'Missions',
      color: 'text-orange-400',
      bg: 'bg-orange-500/20',
      action: () => navigate('/admin?tab=missions')
    },
    {
      icon: TrendingUp,
      label: 'Statistiques',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/20',
      action: () => navigate('/admin?tab=stats')
    },
  ];

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-24 right-6 z-50 w-14 h-14 bg-gradient-to-br from-red-500 to-orange-500 rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform"
        title="Actions Rapides"
      >
        <Zap className="text-white" size={24} />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed bottom-40 right-6 z-50 bg-slate-900 border border-slate-700 rounded-lg shadow-2xl p-4 w-64">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-bold flex items-center gap-2">
                <Zap className="text-red-500" size={18} />
                Actions Rapides
              </h3>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <button
                    key={index}
                    onClick={() => {
                      action.action();
                      setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${action.bg} hover:scale-105 transition-all`}
                  >
                    <Icon className={action.color} size={20} />
                    <span className="text-white font-semibold text-sm">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {profile?.role === 'founder' && (
              <div className="mt-4 pt-4 border-t border-slate-700">
                <p className="text-xs text-yellow-400 font-bold text-center">
                  👑 FONDATEUR - Accès Total
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
