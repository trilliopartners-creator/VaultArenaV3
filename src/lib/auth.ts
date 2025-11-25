import { supabase } from './supabase';
import type { User } from '@supabase/supabase-js';

export interface SignUpData {
  email: string;
  password: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  referredByCode?: string;
}

export interface SignInData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  error?: string;
  user?: User;
}

export async function signUp(data: SignUpData): Promise<AuthResponse> {
  try {
    const usernameCheck = await checkUsernameAvailable(data.username);
    if (!usernameCheck) {
      return {
        success: false,
        error: "Ce nom d'utilisateur est déjà pris"
      };
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          username: data.username,
          display_name: data.displayName || data.username,
          avatar_url: data.avatarUrl
        }
      }
    });

    if (authError) {
      return {
        success: false,
        error: getErrorMessage(authError.message)
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: "Une erreur est survenue lors de la création du compte"
      };
    }

    const referralCode = data.referredByCode || localStorage.getItem('referral_code');
    if (referralCode && authData.user) {
      await supabase.rpc('process_referral_conversion', {
        p_referred_user_id: authData.user.id,
        p_referral_code: referralCode.toLowerCase(),
      });
      localStorage.removeItem('referral_code');
    }

    return {
      success: true,
      user: authData.user
    };
  } catch (error) {
    return {
      success: false,
      error: "Une erreur inattendue s'est produite"
    };
  }
}

export async function signIn(data: SignInData): Promise<AuthResponse> {
  try {
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password
    });

    if (authError) {
      return {
        success: false,
        error: getErrorMessage(authError.message)
      };
    }

    if (!authData.user) {
      return {
        success: false,
        error: "Identifiants incorrects"
      };
    }

    return {
      success: true,
      user: authData.user
    };
  } catch (error) {
    return {
      success: false,
      error: "Une erreur inattendue s'est produite"
    };
  }
}

export async function signOut(): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        error: "Erreur lors de la déconnexion"
      };
    }

    return {
      success: true
    };
  } catch (error) {
    return {
      success: false,
      error: "Une erreur inattendue s'est produite"
    };
  }
}

export async function resetPassword(email: string): Promise<AuthResponse> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`
    });

    if (error) {
      return {
        success: false,
        error: "Impossible d'envoyer l'email de réinitialisation"
      };
    }

    return {
      success: true
    };
  } catch (error) {
    return {
      success: false,
      error: "Une erreur inattendue s'est produite"
    };
  }
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  } catch (error) {
    return null;
  }
}

export async function checkUsernameAvailable(username: string): Promise<boolean> {
  try {
    if (username.length < 3 || username.length > 20) {
      return false;
    }

    const { data } = await supabase
      .from('profiles')
      .select('username')
      .eq('username', username)
      .maybeSingle();

    return !data;
  } catch (error) {
    return false;
  }
}

export async function getUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select(`
        *,
        user_badges!user_badges_user_id_fkey (
          badge_id,
          granted_at,
          badge_definitions (*)
        )
      `)
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data;
  } catch (error) {
    return null;
  }
}

export function getErrorMessage(error: string): string {
  const errorMap: Record<string, string> = {
    'Invalid login credentials': 'Email ou mot de passe incorrect',
    'User already registered': 'Un compte existe déjà avec cet email',
    'Password should be at least 6 characters': 'Le mot de passe doit contenir au moins 6 caractères',
    'Unable to validate email address': 'Adresse email invalide',
    'Email not confirmed': 'Veuillez confirmer votre email',
    'User not found': 'Utilisateur non trouvé',
    'Invalid email': 'Adresse email invalide'
  };

  return errorMap[error] || "Une erreur s'est produite";
}

export function onAuthStateChange(callback: (user: User | null) => void) {
  return supabase.auth.onAuthStateChange((_event, session) => {
    callback(session?.user ?? null);
  });
}
