import { Link, useLocation, useNavigate } from "react-router-dom";
import { Vault, LogOut, User as UserIcon, Settings } from "lucide-react";
import { Avatar } from "../components/ui/Avatar";
import { useAuth, useCanAccessAdmin } from "../hooks/useAuth";
import { signOut } from "../lib/auth";
import { useState, useRef, useEffect } from "react";
import { NotificationCenter } from "../components/NotificationCenter";

export function TopBar() {
  const { user, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const canAccessAdmin = useCanAccessAdmin();
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isActive = (path: string) => location.pathname === path;

  const handleSignOut = async () => {
    await signOut();
    setShowDropdown(false);
    navigate('/');
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }

    if (showDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDropdown]);

  return (
    <div className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-lg border-b border-slate-700/80 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 h-18 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group py-4">
          <div className="text-emerald-400 group-hover:text-emerald-300 transition-all duration-300 group-hover:scale-110">
            <Vault size={32} />
          </div>
          <span className="text-xl font-black text-white group-hover:text-emerald-400 transition-all duration-300 tracking-wide">
            VaultArena
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link
            to="/arena"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/arena')
                ? 'text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50'
            }`}
          >
            Arène
          </Link>
          <Link
            to="/classement"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/classement')
                ? 'text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50'
            }`}
          >
            Classement
          </Link>
          <Link
            to="/creator"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/creator')
                ? 'text-purple-400 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                : 'text-slate-300 hover:text-purple-400 hover:bg-slate-800/50'
            }`}
          >
            Créateurs
          </Link>
          <Link
            to="/membres"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/membres')
                ? 'text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'text-slate-300 hover:text-emerald-400 hover:bg-slate-800/50'
            }`}
          >
            Membres
          </Link>
          <Link
            to="/shop"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/shop')
                ? 'text-purple-400 bg-purple-500/10 shadow-[0_0_15px_rgba(168,85,247,0.3)]'
                : 'text-slate-300 hover:text-purple-400 hover:bg-slate-800/50'
            }`}
          >
            Shop 🛍️
          </Link>
          <Link
            to="/missions"
            className={`text-sm font-bold transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/missions')
                ? 'text-orange-400 bg-orange-500/10 shadow-[0_0_15px_rgba(251,146,60,0.3)]'
                : 'text-slate-300 hover:text-orange-400 hover:bg-slate-800/50'
            }`}
          >
            Missions 🎯
          </Link>
          <Link
            to="/prime"
            className={`text-sm font-black transition-all duration-300 py-2 px-3 rounded-lg ${
              isActive('/prime')
                ? 'text-yellow-400 bg-yellow-500/10 shadow-[0_0_15px_rgba(234,179,8,0.4)]'
                : 'text-yellow-400 hover:text-yellow-300 hover:bg-yellow-500/10'
            }`}
          >
            PRIME ★
          </Link>
          {canAccessAdmin && (
            <Link
              to="/admin"
              className={`text-sm font-black transition-all duration-300 py-2 px-3 rounded-lg ${
                isActive('/admin')
                  ? 'text-red-400 bg-red-500/10 shadow-[0_0_15px_rgba(239,68,68,0.4)]'
                  : 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
              }`}
            >
              ADMIN 🛡️
            </Link>
          )}
        </div>

        {user && profile ? (
          <div className="flex items-center gap-3">
            <NotificationCenter />
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-800/50 border border-slate-700/50 hover:border-emerald-500/50 hover:bg-slate-800 smooth-transition hover:scale-[1.02] focus:outline-none group"
              >
                <Avatar
                  src={profile.avatar_url}
                  alt={profile.display_name}
                  size="sm"
                  isPrime={false}
                />
                <div className="hidden md:flex flex-col items-start">
                  <span className="text-white font-bold text-sm group-hover:text-emerald-400 transition-colors">
                    {profile.username}
                  </span>
                  <div className="flex gap-2 text-xs">
                    <span className="text-emerald-400 font-bold">{profile.vt_points} VT</span>
                    <span className="text-slate-600">•</span>
                    <span className="text-blue-400 font-bold">{profile.rep_points} REP</span>
                  </div>
                </div>
              </button>

            {showDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-lg shadow-xl overflow-hidden z-50">
                <div className="p-4 border-b border-slate-700">
                  <p className="font-bold text-white">{profile.display_name}</p>
                  <p className="text-sm text-slate-400">@{profile.username}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-xs text-emerald-400 font-bold">{profile.vt_points} VT</span>
                    <span className="text-xs text-blue-400 font-bold">{profile.rep_points} REP</span>
                    <span className="text-xs text-yellow-400 font-bold">{profile.vp_points} VP</span>
                  </div>
                </div>

                <div className="py-2">
                  <Link
                    to="/profil"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-slate-700/50 transition-colors"
                  >
                    <UserIcon size={18} className="text-slate-400" />
                    <span className="text-white">Mon profil</span>
                  </Link>
                  <Link
                    to="/profil"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-slate-700/50 transition-colors"
                  >
                    <Settings size={18} className="text-slate-400" />
                    <span className="text-white">Paramètres</span>
                  </Link>
                </div>

                <div className="border-t border-slate-700 py-2">
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-4 py-2 hover:bg-red-500/10 transition-colors w-full text-left"
                  >
                    <LogOut size={18} className="text-red-400" />
                    <span className="text-red-400">Déconnexion</span>
                  </button>
                </div>
              </div>
            )}
            </div>
          </div>
        ) : (
          <Link
            to="/connexion"
            className="px-6 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold transition-all hover:scale-105"
          >
            Connexion
          </Link>
        )}
      </div>
    </div>
  );
}
