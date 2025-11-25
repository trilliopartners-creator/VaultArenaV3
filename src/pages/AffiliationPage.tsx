import { PageLayout } from '../layout/PageLayout';
import { SignatureHeader } from '../components/SignatureHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { AffiliationDashboard } from '../components/affiliation/AffiliationDashboard';
import { ReferralLinkDisplay } from '../components/affiliation/ReferralLinkDisplay';
import { useAuth, useHasBadge } from '../hooks/useAuth';
import { Shield, Crown, Lock, TrendingUp } from 'lucide-react';

export function AffiliationPage() {
  const { profile } = useAuth();
  const hasPartnerBadge = useHasBadge('partner_officiel');

  if (!profile) {
    return (
      <PageLayout pageKey="affiliation">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center py-12">
            <p className="text-slate-400">Connecte-toi pour accéder à l'affiliation</p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout pageKey="affiliation">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="affiliation"
          subtitle="Programme d'Affiliation"
          showStats
          stats={[
            { label: 'REP Gagnés', value: profile.total_referral_earnings || 0 },
            { label: 'Statut', value: hasPartnerBadge ? 'Partenaire' : 'Membre' },
          ]}
        />

        {hasPartnerBadge ? (
          <AffiliationDashboard />
        ) : (
          <div className="space-y-6">
            {/* SIMPLE REFERRAL LINK FOR NON-PARTNERS */}
            {profile.referral_code && (
              <ReferralLinkDisplay referralCode={profile.referral_code} compact />
            )}

            {/* BASIC STATS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <TrendingUp className="text-emerald-400" size={24} />
                  <div className="text-slate-400 text-sm">REP Gagnés</div>
                </div>
                <div className="text-white text-3xl font-bold">
                  {profile.total_referral_earnings || 0}
                </div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="text-cyan-400" size={24} />
                  <div className="text-slate-400 text-sm">Statut</div>
                </div>
                <div className="text-white text-xl font-bold">Membre</div>
              </GlassCard>

              <GlassCard className="p-6">
                <div className="flex items-center gap-3 mb-2">
                  <Crown className="text-yellow-400" size={24} />
                  <div className="text-slate-400 text-sm">Commission</div>
                </div>
                <div className="text-white text-xl font-bold">50 REP</div>
              </GlassCard>
            </div>

            {/* LOCKED DASHBOARD */}
            <GlassCard className="p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-yellow-500/10 to-orange-500/10" />
              <div className="relative z-10">
                <div className="text-center mb-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="text-white" size={40} />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">
                    Dashboard Complet Verrouillé
                  </h2>
                  <p className="text-slate-400">
                    Obtiens le badge <span className="text-yellow-400 font-bold">Partenaire Officiel</span> pour débloquer
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div className="bg-slate-900/50 border border-yellow-500/30 rounded-lg p-4">
                    <h3 className="text-yellow-400 font-bold mb-2">📊 Stats Détaillées</h3>
                    <ul className="text-sm text-slate-300 space-y-1">
                      <li>• Clics en temps réel</li>
                      <li>• Taux de conversion</li>
                      <li>• Graphiques de performance</li>
                      <li>• Historique complet</li>
                    </ul>
                  </div>

                  <div className="bg-slate-900/50 border border-yellow-500/30 rounded-lg p-4">
                    <h3 className="text-yellow-400 font-bold mb-2">🎁 Avantages Exclusifs</h3>
                    <ul className="text-sm text-slate-300 space-y-1">
                      <li>• Commission bonifiée +20%</li>
                      <li>• Ressources marketing</li>
                      <li>• Support prioritaire</li>
                      <li>• Accès anticipé features</li>
                    </ul>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/50 rounded-lg p-6">
                  <h3 className="text-white font-bold mb-3">Comment devenir Partenaire Officiel ?</h3>
                  <div className="space-y-2 text-sm text-slate-300">
                    <p>✓ Avoir parrainé <span className="text-yellow-400 font-bold">10+ membres actifs</span></p>
                    <p>✓ Avoir généré <span className="text-yellow-400 font-bold">1000+ REP</span> via affiliation</p>
                    <p>✓ Ou être attribué manuellement par l'équipe admin</p>
                  </div>
                  <p className="text-slate-400 text-xs mt-4">
                    Continue à parrainer des amis pour débloquer le statut automatiquement !
                  </p>
                </div>
              </div>
            </GlassCard>

            {/* INFO */}
            <GlassCard className="p-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
              <h3 className="text-lg font-bold text-white mb-3">💡 Programme d'Affiliation</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Partage ton lien et gagne <span className="text-emerald-400 font-bold">+50 REP</span> par inscription</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Utilise tes REP dans la Boutique pour acheter des cosmétiques</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Deviens Partenaire Officiel pour des commissions bonifiées</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>Demande un paiement à partir de 1000 REP accumulés</span>
                </li>
              </ul>
            </GlassCard>
          </div>
        )}
      </div>
    </PageLayout>
  );
}
