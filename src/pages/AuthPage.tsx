import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { PageLayout } from '../layout/PageLayout';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/ui/ToastContainer';
import { Vault, Mail, Lock, User, Check, AlertCircle } from 'lucide-react';
import { signIn, signUp, checkUsernameAvailable } from '../lib/auth';

type AuthMode = 'signin' | 'signup';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [mode, setMode] = useState<AuthMode>('signin');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  const from = (location.state as { from?: string })?.from || '/arena';

  useEffect(() => {
    const savedReferralCode = localStorage.getItem('referral_code');
    if (savedReferralCode && mode === 'signup') {
      setReferralCode(savedReferralCode.toLowerCase());
    }
  }, [mode]);

  const handleUsernameChange = async (value: string) => {
    setUsername(value);
    setUsernameAvailable(null);

    if (value.length < 3) return;

    setCheckingUsername(true);
    const available = await checkUsernameAvailable(value);
    setUsernameAvailable(available);
    setCheckingUsername(false);
  };

  const validateSignUp = () => {
    if (username.length < 3 || username.length > 20) {
      setError('Le nom d\'utilisateur doit contenir entre 3 et 20 caractères');
      return false;
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Le nom d\'utilisateur ne peut contenir que des lettres, chiffres et underscores');
      return false;
    }

    if (!usernameAvailable) {
      setError('Ce nom d\'utilisateur n\'est pas disponible');
      return false;
    }

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return false;
    }

    if (!acceptTerms) {
      setError('Vous devez accepter les conditions d\'utilisation');
      return false;
    }

    return true;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setLoadingMessage('Connexion en cours...');

    const result = await signIn({ email, password });

    if (result.success) {
      setLoadingMessage('Chargement de votre profil...');
      toast.success('Connexion réussie !');
      await new Promise(resolve => setTimeout(resolve, 500));
      navigate(from, { replace: true });
    } else {
      setError(result.error || 'Erreur de connexion');
      toast.error(result.error || 'Erreur de connexion');
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateSignUp()) {
      return;
    }

    setLoading(true);
    setLoadingMessage('Création de votre compte...');

    const result = await signUp({
      email,
      password,
      username,
      displayName: displayName || username,
      referredByCode: referralCode || undefined
    });

    if (result.success) {
      setSuccess('Compte créé avec succès ! Redirection...');
      toast.success('Bienvenue sur The Vault ! 🎉');
      setTimeout(() => {
        navigate('/onboarding', { replace: true });
      }, 1000);
    } else {
      setError(result.error || 'Erreur lors de la création du compte');
      toast.error(result.error || 'Erreur lors de la création du compte');
      setLoading(false);
      setLoadingMessage('');
    }
  };

  const toggleMode = () => {
    setMode(mode === 'signin' ? 'signup' : 'signin');
    setError('');
    setSuccess('');
  };

  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return { strength: 0, label: '' };
    if (pwd.length < 6) return { strength: 1, label: 'Faible', color: 'bg-red-500' };
    if (pwd.length < 10) return { strength: 2, label: 'Moyen', color: 'bg-yellow-500' };
    if (pwd.length < 14) return { strength: 3, label: 'Bon', color: 'bg-emerald-500' };
    return { strength: 4, label: 'Excellent', color: 'bg-emerald-400' };
  };

  const passwordStrength = getPasswordStrength(password);

  return (
    <PageLayout pageKey="home">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Vault size={48} className="text-emerald-400" />
              <h1 className="text-4xl font-black text-white">VaultArena</h1>
            </div>
            <p className="text-slate-400">
              {mode === 'signin'
                ? 'Connectez-vous pour accéder à votre compte'
                : 'Créez votre compte et rejoignez la communauté'}
            </p>
          </div>

          <GlassCard className="p-8">
            {error && (
              <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 flex items-start gap-3">
                <AlertCircle size={20} className="text-red-400 mt-0.5 flex-shrink-0" />
                <p className="text-red-300 text-sm">{error}</p>
              </div>
            )}

            {success && (
              <div className="mb-6 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-3">
                <Check size={20} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                <p className="text-emerald-300 text-sm">{success}</p>
              </div>
            )}

            <form onSubmit={mode === 'signin' ? handleSignIn : handleSignUp} className="space-y-5">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">
                      Nom d'utilisateur *
                    </label>
                    <div className="relative">
                      <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                        placeholder="votre_pseudo"
                        required
                        minLength={3}
                        maxLength={20}
                      />
                      {checkingUsername && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                      {!checkingUsername && usernameAvailable !== null && username.length >= 3 && (
                        <div className="absolute right-4 top-1/2 -translate-y-1/2">
                          {usernameAvailable ? (
                            <Check size={20} className="text-emerald-400" />
                          ) : (
                            <AlertCircle size={20} className="text-red-400" />
                          )}
                        </div>
                      )}
                    </div>
                    {username.length >= 3 && usernameAvailable !== null && (
                      <p className={`text-xs mt-1 ${usernameAvailable ? 'text-emerald-400' : 'text-red-400'}`}>
                        {usernameAvailable ? 'Nom d\'utilisateur disponible' : 'Nom d\'utilisateur déjà pris'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">
                      Nom d'affichage (optionnel)
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                      placeholder="Votre nom affiché"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">
                  Email *
                </label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    placeholder="email@exemple.com"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-300 mb-2">
                  Mot de passe *
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                    placeholder="••••••••"
                    required
                    minLength={mode === 'signup' ? 8 : 6}
                  />
                </div>
                {mode === 'signup' && password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map((level) => (
                        <div
                          key={level}
                          className={`h-1 flex-1 rounded-full transition-all ${
                            level <= passwordStrength.strength
                              ? passwordStrength.color
                              : 'bg-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                    <p className={`text-xs ${passwordStrength.strength >= 3 ? 'text-emerald-400' : 'text-yellow-400'}`}>
                      Force du mot de passe: {passwordStrength.label}
                    </p>
                  </div>
                )}
              </div>

              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-sm font-bold text-slate-300 mb-2">
                      Code de parrainage (optionnel)
                    </label>
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toLowerCase())}
                      className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all lowercase"
                      placeholder="pseudo"
                    />
                    <p className="text-xs text-slate-500 mt-1">
                      +50 REP pour vous et votre parrain !
                    </p>
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="terms"
                      checked={acceptTerms}
                      onChange={(e) => setAcceptTerms(e.target.checked)}
                      className="mt-1 w-5 h-5 rounded border-slate-600 text-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                      required
                    />
                    <label htmlFor="terms" className="text-sm text-slate-400 flex-1">
                      J'accepte les{' '}
                      <a href="/regles" className="text-emerald-400 hover:text-emerald-300">
                        conditions d'utilisation
                      </a>{' '}
                      et la politique de confidentialité
                    </label>
                  </div>
                </>
              )}

              {loading && loadingMessage && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-emerald-400 font-medium text-sm">{loadingMessage}</p>
                  </div>
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                className="w-full py-3 text-base font-bold"
                disabled={loading || (mode === 'signup' && !usernameAvailable)}
              >
                {loading
                  ? 'Chargement...'
                  : mode === 'signin'
                    ? 'Se connecter'
                    : 'Créer mon compte'}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <button
                onClick={toggleMode}
                className="text-sm text-slate-400 hover:text-emerald-400 transition-colors"
              >
                {mode === 'signin'
                  ? "Pas encore de compte ? Créer un compte"
                  : "Déjà un compte ? Se connecter"}
              </button>
            </div>

            {mode === 'signin' && (
              <div className="mt-4 text-center">
                <a href="/reset-password" className="text-xs text-slate-500 hover:text-emerald-400 transition-colors">
                  Mot de passe oublié ?
                </a>
              </div>
            )}
          </GlassCard>
        </div>
      </div>
    </PageLayout>
  );
}
