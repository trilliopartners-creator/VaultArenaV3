import { Link, useSearchParams } from "react-router-dom";
import { PageLayout } from "../layout/PageLayout";
import { SignatureHeader } from "../components/SignatureHeader";
import { StatCard } from "../components/ui/StatCard";
import { Button } from "../components/ui/Button";
import { QuestPanel } from "../components/QuestPanel";
import { Users, Calendar, Sparkles } from "lucide-react";
import { useVaultState } from "../state/VaultContext";
import { getUpcomingMatchesCount } from "../utils/statsHelpers";
import { supabase } from "../lib/supabase";
import { useEffect } from "react";

export function HomePage() {
  const state = useVaultState();
  const [searchParams] = useSearchParams();

  const upcomingMatches = getUpcomingMatchesCount(state.matches);
  const totalUsers = state.users.length;

  useEffect(() => {
    const refCode = searchParams.get('ref');
    if (refCode) {
      localStorage.setItem('referral_code', refCode);

      supabase.rpc('track_referral_click', {
        p_referral_code: refCode,
        p_ip_address: null,
        p_user_agent: navigator.userAgent,
        p_referrer_url: document.referrer || null,
      }).then(({ data, error }) => {
        if (error) {
          console.error('Error tracking referral:', error);
        } else {
          console.log('Referral tracked:', data);
        }
      });
    }
  }, [searchParams]);

  return (
    <PageLayout pageKey="home">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <SignatureHeader
          variant="home"
          subtitle="Plaza centrale du Vault"
          showStats
          stats={[
            { label: "Membres", value: totalUsers },
            { label: "Matchs du jour", value: upcomingMatches },
            { label: "Événements", value: 3 },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <StatCard
            icon={<Users />}
            label="Membres actifs"
            value={totalUsers}
            accent="emerald"
          />
          <StatCard
            icon={<Calendar />}
            label="Matchs disponibles"
            value={upcomingMatches}
            accent="cyan"
          />
          <StatCard
            icon={<Sparkles />}
            label="Événements"
            value="3 en cours"
            accent="gold"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              Entrez dans l'Arène
            </h2>
            <p className="text-slate-300 mb-6">
              Pronostiquez sur vos matchs favoris et grimpez au sommet du classement.
              Chaque victoire vous rapproche de la gloire !
            </p>
            <Link to="/arena">
              <Button variant="primary" className="w-full">
                Voir les matchs
              </Button>
            </Link>
          </div>

          <div className="bg-slate-900/60 backdrop-blur-md border border-slate-700 rounded-xl p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              Classements VaultArena
            </h2>
            <p className="text-slate-300 mb-6">
              Découvrez qui domine le classement VT, REP et VP.
              Défiez les meilleurs et rejoignez l'élite !
            </p>
            <Link to="/classement">
              <Button variant="secondary" className="w-full">
                Voir le classement
              </Button>
            </Link>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/30 rounded-xl p-6 mb-8">
          <div className="flex items-center gap-4 mb-4">
            <div className="text-yellow-400 text-4xl">★</div>
            <div>
              <h3 className="text-xl font-bold text-white">Hall PRIME</h3>
              <p className="text-slate-300">
                Rejoignez l'élite VaultArena et débloquez des avantages exclusifs
              </p>
            </div>
          </div>
          <Link to="/prime">
            <Button variant="secondary" className="bg-yellow-600 hover:bg-yellow-500 border-yellow-500">
              Découvrir PRIME
            </Button>
          </Link>
        </div>

        <QuestPanel quests={state.quests} />
      </div>
    </PageLayout>
  );
}
