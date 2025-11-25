import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { Check, ChevronRight, Sparkles, Trophy, Users, Zap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';

type OnboardingStep = 'welcome' | 'avatar' | 'country' | 'bio' | 'tour';

const countries = [
  { code: 'FR', flag: '🇫🇷', name: 'France' },
  { code: 'BE', flag: '🇧🇪', name: 'Belgique' },
  { code: 'CH', flag: '🇨🇭', name: 'Suisse' },
  { code: 'CA', flag: '🇨🇦', name: 'Canada' },
  { code: 'US', flag: '🇺🇸', name: 'États-Unis' },
  { code: 'GB', flag: '🇬🇧', name: 'Royaume-Uni' },
  { code: 'DE', flag: '🇩🇪', name: 'Allemagne' },
  { code: 'ES', flag: '🇪🇸', name: 'Espagne' },
  { code: 'IT', flag: '🇮🇹', name: 'Italie' },
  { code: 'PT', flag: '🇵🇹', name: 'Portugal' },
  { code: 'OTHER', flag: '🌍', name: 'Autre' }
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { profile, refreshProfile } = useAuth();
  const [step, setStep] = useState<OnboardingStep>('welcome');
  const [saving, setSaving] = useState(false);

  const [avatarUrl, setAvatarUrl] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');
  const [bio, setBio] = useState('');

  const steps: OnboardingStep[] = ['welcome', 'avatar', 'country', 'bio', 'tour'];
  const currentStepIndex = steps.indexOf(step);
  const progress = ((currentStepIndex + 1) / steps.length) * 100;

  const handleNext = async () => {
    const nextIndex = currentStepIndex + 1;

    if (step === 'avatar' || step === 'country' || step === 'bio') {
      await saveProgress();
    }

    if (nextIndex >= steps.length) {
      navigate('/arena', { replace: true });
    } else {
      setStep(steps[nextIndex]);
    }
  };

  const handleSkip = () => {
    const nextIndex = currentStepIndex + 1;
    if (nextIndex >= steps.length) {
      navigate('/arena', { replace: true });
    } else {
      setStep(steps[nextIndex]);
    }
  };

  const saveProgress = async () => {
    if (!profile) return;

    setSaving(true);

    const updates: Record<string, string> = {};

    if (step === 'avatar' && avatarUrl) {
      updates.avatar_url = avatarUrl;
    }

    if (step === 'country' && selectedCountry) {
      updates.country = selectedCountry;
    }

    if (step === 'bio' && bio) {
      updates.bio = bio;
    }

    if (Object.keys(updates).length > 0) {
      await supabase
        .from('profiles')
        .update(updates)
        .eq('id', profile.id);

      await refreshProfile();
    }

    setSaving(false);
  };

  return (
    <PageLayout pageKey="home">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          <div className="mb-6">
            <div className="h-2 bg-slate-800/50 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-slate-400 text-sm mt-2 text-center">
              Étape {currentStepIndex + 1} sur {steps.length}
            </p>
          </div>

          <GlassCard className="p-8">
            {step === 'welcome' && (
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Sparkles size={36} className="text-white" />
                </div>
                <h1 className="text-3xl font-black text-white mb-4">
                  Bienvenue sur VaultArena !
                </h1>
                <p className="text-slate-300 text-lg mb-6 max-w-lg mx-auto">
                  Félicitations {profile?.display_name} ! Ton compte a été créé avec succès.
                </p>
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-6 mb-8">
                  <div className="flex items-center justify-center gap-4 text-emerald-300">
                    <Trophy size={24} />
                    <div>
                      <p className="font-bold text-lg">+50 VT de bienvenue</p>
                      <p className="text-sm text-emerald-400">Badge LVL 1 débloqué</p>
                    </div>
                  </div>
                </div>
                <p className="text-slate-400 mb-8">
                  Prends quelques instants pour personnaliser ton profil et découvrir VaultArena.
                </p>
                <Button
                  onClick={handleNext}
                  variant="primary"
                  className="px-8 py-3"
                >
                  Commencer
                  <ChevronRight size={20} className="ml-2" />
                </Button>
              </div>
            )}

            {step === 'avatar' && (
              <div>
                <h2 className="text-2xl font-black text-white mb-2">
                  Choisis ton avatar
                </h2>
                <p className="text-slate-400 mb-6">
                  Tu pourras le modifier plus tard dans ton profil
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">
                      URL de l'avatar (optionnel)
                    </label>
                    <input
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      placeholder="https://exemple.com/avatar.jpg"
                    />
                  </div>

                  {avatarUrl && (
                    <div className="flex justify-center">
                      <img
                        src={avatarUrl}
                        alt="Aperçu"
                        className="w-32 h-32 rounded-full border-4 border-emerald-500/30 object-cover"
                        onError={() => setAvatarUrl('')}
                      />
                    </div>
                  )}

                  <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-4">
                    <p className="text-sm text-slate-400">
                      💡 Astuce : Utilise une image depuis{' '}
                      <a
                        href="https://www.gravatar.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-400 hover:text-emerald-300"
                      >
                        Gravatar
                      </a>
                      {' '}ou un service d'hébergement d'images
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <Button
                    onClick={handleSkip}
                    variant="secondary"
                    className="flex-1"
                  >
                    Passer
                  </Button>
                  <Button
                    onClick={handleNext}
                    variant="primary"
                    disabled={saving}
                    className="flex-1"
                  >
                    {saving ? 'Enregistrement...' : 'Suivant'}
                  </Button>
                </div>
              </div>
            )}

            {step === 'country' && (
              <div>
                <h2 className="text-2xl font-black text-white mb-2">
                  D'où viens-tu ?
                </h2>
                <p className="text-slate-400 mb-6">
                  Cela nous permet de te proposer du contenu adapté
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-8">
                  {countries.map((country) => (
                    <button
                      key={country.code}
                      onClick={() => setSelectedCountry(country.code)}
                      className={`p-4 rounded-lg border-2 transition-all ${
                        selectedCountry === country.code
                          ? 'border-emerald-500 bg-emerald-500/10'
                          : 'border-slate-700/50 bg-slate-800/30 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-3xl mb-2">{country.flag}</div>
                      <div className="text-sm font-bold text-white">{country.name}</div>
                    </button>
                  ))}
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleSkip}
                    variant="secondary"
                    className="flex-1"
                  >
                    Passer
                  </Button>
                  <Button
                    onClick={handleNext}
                    variant="primary"
                    disabled={saving || !selectedCountry}
                    className="flex-1"
                  >
                    {saving ? 'Enregistrement...' : 'Suivant'}
                  </Button>
                </div>
              </div>
            )}

            {step === 'bio' && (
              <div>
                <h2 className="text-2xl font-black text-white mb-2">
                  Dis-nous en plus sur toi
                </h2>
                <p className="text-slate-400 mb-6">
                  Une courte bio pour te présenter à la communauté
                </p>

                <div className="space-y-4 mb-8">
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value.slice(0, 200))}
                    className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
                    placeholder="Ex: Passionné de sport, fan de pronostics et amateur de stats..."
                    rows={4}
                    maxLength={200}
                  />
                  <p className="text-sm text-slate-500 text-right">
                    {bio.length}/200 caractères
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleSkip}
                    variant="secondary"
                    className="flex-1"
                  >
                    Passer
                  </Button>
                  <Button
                    onClick={handleNext}
                    variant="primary"
                    disabled={saving}
                    className="flex-1"
                  >
                    {saving ? 'Enregistrement...' : 'Suivant'}
                  </Button>
                </div>
              </div>
            )}

            {step === 'tour' && (
              <div>
                <h2 className="text-2xl font-black text-white mb-2 text-center">
                  Comment fonctionne VaultArena ?
                </h2>
                <p className="text-slate-400 mb-8 text-center">
                  Découvre les fonctionnalités principales
                </p>

                <div className="space-y-4 mb-8">
                  <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Trophy size={24} className="text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white mb-1">Fais des prédictions</h3>
                      <p className="text-sm text-slate-400">
                        Parie sur les matchs avec tes VaultTokens et grimpe dans le classement
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Zap size={24} className="text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white mb-1">Gagne des points</h3>
                      <p className="text-sm text-slate-400">
                        Accumule des VT, REP et VP pour débloquer des badges et monter de niveau
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-800/30 border border-slate-700/50 rounded-lg p-5 flex gap-4">
                    <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Users size={24} className="text-emerald-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white mb-1">Rejoins la communauté</h3>
                      <p className="text-sm text-slate-400">
                        Partage ton code de parrainage et gagne des bonus pour chaque filleul
                      </p>
                    </div>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-5 text-center">
                    <p className="text-emerald-300 font-bold mb-2">
                      Ton code de parrainage
                    </p>
                    <p className="text-2xl font-black text-white tracking-wider">
                      {profile?.referral_code || 'Chargement...'}
                    </p>
                    <p className="text-xs text-emerald-400 mt-2">
                      Partage-le pour gagner +25 VT par filleul !
                    </p>
                  </div>
                </div>

                <Button
                  onClick={() => navigate('/arena', { replace: true })}
                  variant="primary"
                  className="w-full py-3 text-lg font-bold"
                >
                  <Check size={20} className="mr-2" />
                  Commencer l'aventure
                </Button>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </PageLayout>
  );
}
