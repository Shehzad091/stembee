import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { AuthError, Session, User } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

export type AppRole = Database['public']['Enums']['app_role'];

/**
 * Google sign-in is configured in the live Supabase project (Authentication →
 * Providers → Google). Set VITE_GOOGLE_SIGN_IN=false to hide the buttons, for
 * example on a local stack without a Google client.
 */
export const GOOGLE_SIGN_IN_ENABLED = import.meta.env.VITE_GOOGLE_SIGN_IN !== 'false';

// We map Supabase's user data to a clean StudentUser object for your app
export type StudentUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string;
};

interface AuthContextType {
  user: StudentUser | null;
  session: Session | null;
  /** True until the session and the user's roles are both known. */
  loading: boolean;
  /** Roles granted in the database. Empty when logged out. */
  roles: AppRole[];
  hasRole: (role: AppRole) => boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null }>;
  /** `needsEmailConfirmation` is true when the account exists but must be confirmed by email first. */
  signUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{ error: AuthError | null; needsEmailConfirmation: boolean }>;
  /** `redirectTo` is where to land after Google; defaults to this site's home page. */
  signInWithGoogle: (redirectTo?: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<{ error: AuthError | null }>;
  updatePassword: (password: string) => Promise<{ error: AuthError | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const formatUser = (supabaseUser: User | undefined | null): StudentUser | null => {
  if (!supabaseUser || !supabaseUser.email) return null;
  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    // Grab name/avatar from sign-up or Google OAuth metadata if it exists
    name:
      supabaseUser.user_metadata?.full_name ||
      supabaseUser.user_metadata?.name ||
      supabaseUser.email.split('@')[0],
    avatarUrl: supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture || '',
  };
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [roles, setRoles] = useState<AppRole[]>([]);
  // The user id the current `roles` value belongs to (null = logged out).
  const [rolesFor, setRolesFor] = useState<string | null>(null);

  useEffect(() => {
    const applySession = (next: Session | null) => {
      setSession(next);
      setUser(formatUser(next?.user));
      setSessionLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      applySession(next);
    });

    const hasOAuthCallback =
      window.location.hash.includes('access_token') || window.location.hash.includes('error');

    // On an OAuth callback, supabase-js reads the tokens from the URL and fires
    // onAuthStateChange itself; the timeout is a fallback if that never happens.
    const timeout = setTimeout(
      () => supabase.auth.getSession().then(({ data }) => applySession(data.session)),
      hasOAuthCallback ? 5000 : 0,
    );

    return () => {
      subscription.unsubscribe();
      clearTimeout(timeout);
    };
  }, []);

  // Roles come from the database, never from anything the browser can edit.
  const userId = user?.id ?? null;
  useEffect(() => {
    if (!userId) {
      setRoles([]);
      setRolesFor(null);
      return;
    }

    let cancelled = false;
    supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) console.error('Could not load roles:', error.message);
        setRoles((data ?? []).map((row) => row.role));
        setRolesFor(userId);
      });

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName.trim() },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });
    return { error, needsEmailConfirmation: !error && !data.session };
  };

  const signInWithGoogle = async (redirectTo?: string) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectTo ?? `${window.location.origin}`,
      },
    });
    if (error) console.error('Google login error:', error.message);
  };

  const sendPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    return { error };
  };

  const updatePassword = async (password: string) => {
    const { error } = await supabase.auth.updateUser({ password });
    return { error };
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const hasRole = useCallback((role: AppRole) => roles.includes(role), [roles]);

  const loading = sessionLoading || rolesFor !== userId;

  const value: AuthContextType = {
    user,
    session,
    loading,
    roles,
    hasRole,
    signIn,
    signUp,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render the app until Supabase finishes checking who is logged in */}
      {!sessionLoading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
