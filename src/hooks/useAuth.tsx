import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { onAuthStateChange, getCurrentUser, getUserProfile } from '../lib/auth';

interface UserProfile {
  id: string;
  username: string;
  display_name: string;
  email: string;
  avatar_url?: string;
  country?: string;
  bio?: string;
  role: 'founder' | 'admin' | 'member';
  level: number;
  vt_points: number;
  rep_points: number;
  vp_points: number;
  total_wins: number;
  total_losses: number;
  best_streak: number;
  current_streak: number;
  referral_code?: string;
  referred_by?: string;
  created_at: string;
  updated_at: string;
  user_badges?: Array<{
    badge_id: string;
    granted_at: string;
    badge_definitions: {
      id: string;
      badge_key: string;
      display_name: string;
      description: string;
      color_hex: string;
      icon?: string;
      rarity: string;
      can_access_admin: boolean;
      can_access_prime: boolean;
      permissions: Record<string, unknown>;
    };
  }>;
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string) => {
    const profileData = await getUserProfile(userId);
    setProfile(profileData);
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  useEffect(() => {
    getCurrentUser().then((currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        loadProfile(currentUser.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: authListener } = onAuthStateChange((newUser) => {
      setUser(newUser);
      if (newUser) {
        loadProfile(newUser.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function useUser() {
  const { profile, loading } = useAuth();
  return { user: profile, loading };
}

export function useRequireAuth() {
  const { user, loading } = useAuth();
  return { isAuthenticated: !!user, loading };
}

export function useHasBadge(badgeKey: string) {
  const { profile } = useAuth();

  if (!profile?.user_badges) return false;

  return profile.user_badges.some(
    ub => ub.badge_definitions.badge_key === badgeKey
  );
}

export function useHasAnyBadge(badgeKeys: string[]) {
  const { profile } = useAuth();

  if (!profile?.user_badges) return false;

  return profile.user_badges.some(
    ub => badgeKeys.includes(ub.badge_definitions.badge_key)
  );
}

export function useCanAccessAdmin() {
  const { profile } = useAuth();

  if (!profile) return false;

  if (profile.role === 'founder' || profile.role === 'admin') {
    return true;
  }

  if (!profile.user_badges) return false;

  return profile.user_badges.some(
    ub => ub.badge_definitions.can_access_admin === true
  );
}
