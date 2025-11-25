import { Link, useLocation } from "react-router-dom";
import { Home, Swords, Trophy, User, Crown, Sparkles, Shield, ShoppingBag } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export function BottomNav() {
  const location = useLocation();
  const { profile } = useAuth();

  const isFounder = profile?.role === 'founder';

  const navItems = [
    { path: "/", icon: Home, label: "Accueil" },
    { path: "/arena", icon: Swords, label: "Arène" },
    { path: "/shop", icon: ShoppingBag, label: "Shop" },
    { path: "/classement", icon: Trophy, label: "Classement" },
    { path: "/profil", icon: User, label: "Profil" },
  ];

  if (isFounder) {
    navItems.push({ path: "/admin", icon: Shield, label: "Admin" });
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-slate-900/98 backdrop-blur-xl border-t border-slate-700/80 shadow-[0_-4px_20px_rgba(0,0,0,0.3)] md:hidden">
      <div className="flex justify-around items-center h-18 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 h-full py-2 transition-all duration-300 rounded-lg ${
                isActive
                  ? "text-emerald-400 bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
              <span className={`text-xs mt-1 font-semibold ${isActive ? 'font-bold' : ''}`}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
