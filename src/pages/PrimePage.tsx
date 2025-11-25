import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { GlassCard } from "../components/ui/GlassCard";
import { Avatar } from "../components/ui/Avatar";
import { Crown, Star, Zap, Shield, Trophy } from "lucide-react";
import { useVaultState } from "../state/VaultContext";

export function PrimePage() {
  const state = useVaultState();

  const topUsers = state.users
    .sort((a, b) => b.vtPoints - a.vtPoints)
    .slice(0, 10);

  return (
    <PageLayout pageKey="prime">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="prime"
          subtitle="Hall PRIME"
          showStats
          stats={[
            { label: "Top Membres", value: topUsers.length },
            { label: "Total VT", value: state.users.reduce((sum, u) => sum + u.vtPoints, 0) },
          ]}
        />

        <div className="mb-8">
          <GlassCard className="p-8 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 border-yellow-500/30">
            <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Star className="text-yellow-400" />
              Qu'est-ce que PRIME ?
            </h2>
            <p className="text-slate-300 mb-6">
              PRIME est le statut d'élite de VaultArena, réservé aux meilleurs prédicteurs
              et membres les plus actifs de la communauté. Rejoignez le sommet et débloquez
              des avantages exclusifs.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Matchs exclusifs</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  Accès aux matchs PRIME avec des cotes optimisées
                </p>
              </div>

              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Trophy className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Bonus VT</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  +20% de points sur tous vos pronos gagnants
                </p>
              </div>

              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Badge exclusif</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  Badge doré visible sur tous vos profils et classements
                </p>
              </div>

              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Star className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Événements VIP</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  Invitations aux tournois et événements réservés
                </p>
              </div>

              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Crown className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Support prioritaire</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  Assistance dédiée et réponses en priorité
                </p>
              </div>

              <div className="bg-slate-900/60 border border-yellow-500/20 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Zap className="text-yellow-400" size={24} />
                  <h3 className="text-white font-bold">Early access</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  Accès anticipé aux nouvelles fonctionnalités
                </p>
              </div>
            </div>
          </GlassCard>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
            <Crown className="text-yellow-400" />
            Hall of Fame TOP 10
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topUsers.length === 0 ? (
              <GlassCard className="col-span-full p-8 text-center">
                <p className="text-slate-400">Aucun membre pour le moment</p>
              </GlassCard>
            ) : (
              topUsers.map((user, index) => {
                const rankColor =
                  index === 0
                    ? "from-yellow-400 to-orange-400"
                    : index === 1
                    ? "from-slate-300 to-slate-400"
                    : index === 2
                    ? "from-orange-400 to-orange-500"
                    : "from-slate-600 to-slate-700";

                return (
                  <GlassCard
                    key={user.id}
                    className="p-6 border-yellow-500/30 bg-gradient-to-br from-yellow-500/5 to-transparent"
                    hover
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative">
                        <Avatar
                          src={user.avatarUrl}
                          alt={user.displayName}
                          size="lg"
                          isPrime={false}
                        />
                        <div
                          className={`absolute -top-2 -left-2 w-8 h-8 bg-gradient-to-br ${rankColor} rounded-full flex items-center justify-center text-slate-950 font-bold text-sm`}
                        >
                          {index + 1}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-white font-bold mb-1">{user.displayName}</h3>
                        <p className="text-slate-400 text-sm mb-3">
                          @{user.username}
                        </p>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="text-yellow-400 font-bold">{user.vtPoints}</div>
                            <div className="text-slate-500 text-xs">VT</div>
                          </div>
                          <div>
                            <div className="text-yellow-400 font-bold">{user.repPoints}</div>
                            <div className="text-slate-500 text-xs">REP</div>
                          </div>
                          <div>
                            <div className="text-yellow-400 font-bold">{user.vpPoints}</div>
                            <div className="text-slate-500 text-xs">VP</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                );
              })
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
