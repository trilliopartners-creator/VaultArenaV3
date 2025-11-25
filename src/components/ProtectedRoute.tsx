import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoadingScreen } from './LoadingScreen';

interface ProtectedRouteProps {
  children: ReactNode;
  requireAdmin?: boolean;
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Navigate to="/connexion" state={{ from: location.pathname }} replace />;
  }

  if (!profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-white font-bold text-lg mb-2">Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  if (requireAdmin && profile) {
    const canAccessAdmin =
      profile.role === 'founder' ||
      profile.role === 'admin' ||
      profile.user_badges?.some(
        (ub) => ub.badge_definitions.can_access_admin === true
      );

    if (!canAccessAdmin) {
      return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
}
