import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User, Check, AlertCircle } from 'lucide-react';
import { signUp, checkUsernameAvailable } from '../lib/auth';
import { GlassCard } from '../components/ui/GlassCard';
import { Button } from '../components/ui/Button';

export function InscriptionPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState<boolean | null>(null);
  const [checkingUsername, setCheckingUsername] = useState(false);

  useEffect(() => {
    const savedReferralCode = localStorage.getItem('referral_code');
    if (savedReferralCode) {
      setReferralCode(savedReferralCode.toLowerCase());
    }
  }, []);

  const handleUsernameChange = async (value: string) => {
    setUsername(value);
    setUsernameAvailable(null);

    if (value.length < 3) return;

    setCheckingUsername(true);
    const available = await checkUsernameAvailable(value);
    setUsernameAvailable(available);
    setCheckingUsername(false);
  };

  const getPasswordStrength = (pwd: string) => {
    if (pwd.length === 0) return { strength: 0, label: '', color: '' };
    if (pwd.length < 6) return { strength: 1, label: 'Faible', color: 'bg-red-500' };
    if (pwd.length < 8) return { strength: 2, label: 'Moyen', color: 'bg-yellow-500' };
    if (pwd.length < 12) return { strength: 3, label: 'Bon', color: 'bg-emerald-500' };
    return { strength: 4, label: 'Excellent', color: 'bg-cyan-500' };
  };

  const passwordStrength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!acceptTerms) {
      setError('Vous devez accepter les conditions d\'utilisation');
      return;
    }

    if (username.length < 3) {
      setError('Le nom d\'utilisateur doit contenir au moins 3 caractères');
      return;
    }

    if (!usernameAvailable) {
      setError('Ce nom d\'utilisateur n\'est pas disponible');
      return;
    }

    setLoading(true);

    const result = await signUp({
      email,
      password,
      username,
      displayName: displayName || username,
      referredByCode: referralCode || undefined
    });

    if (result.success) {
      navigate('/onboarding');
    } else {
      setError(result.error || 'Erreur lors de la création du compte');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-8">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <span className="text-2xl font-bold text-white">V</span>
            </div>
            <h1 className="text-3xl font-bold text-white">VaultArena</h1>
          </div>
          <p className="text-slate-400">Créez votre compte et rejoignez la communauté</p>
        </div>

        <GlassCard className="p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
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
                  className="w-full pl-12 pr-12 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all"
                  placeholder="votre_pseudo"
                  required
                  minLength={3}
                  maxLength={20}
                  disabled={loading}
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
                disabled={loading}
              />
            </div>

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
                  placeholder="votre@email.com"
                  required
                  disabled={loading}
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
                  minLength={8}
                  disabled={loading}
                />
              </div>
              {password.length > 0 && (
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
                  <p className="text-xs text-slate-400">
                    Force du mot de passe: {passwordStrength.label}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                Code de parrainage (optionnel)
              </label>
              <input
                type="text"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toLowerCase())}
                className="w-full px-4 py-3 rounded-lg bg-slate-800/50 border border-slate-600/50 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 transition-all uppercase"
                placeholder="CODE123"
                disabled={loading}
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
                <Link to="/regles" className="text-emerald-400 hover:text-emerald-300">
                  conditions d'utilisation
                </Link>{' '}
                et la politique de confidentialité
              </label>
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full py-3 text-base font-bold"
              disabled={loading || !usernameAvailable}
            >
              {loading ? 'Création du compte...' : 'Créer mon compte'}
            </Button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <Link
              to="/connexion"
              className="block text-sm text-slate-400 hover:text-emerald-400 transition-colors"
            >
              Déjà un compte ? Se connecter
            </Link>
            <Link
              to="/"
              className="block text-sm text-slate-500 hover:text-slate-300 transition-colors"
            >
              Retour à l'accueil
            </Link>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
