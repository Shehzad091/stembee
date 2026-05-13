import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Session, User } from '@supabase/supabase-js';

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
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper function to format Supabase user data
  const formatUser = (supabaseUser: User | undefined | null): StudentUser | null => {
    if (!supabaseUser || !supabaseUser.email) return null;
    return {
      id: supabaseUser.id,
      email: supabaseUser.email,
      // Grab name/avatar from Google OAuth metadata if it exists
      name: supabaseUser.user_metadata?.full_name || supabaseUser.user_metadata?.name || supabaseUser.email.split('@')[0],
      avatarUrl: supabaseUser.user_metadata?.avatar_url || supabaseUser.user_metadata?.picture || '',
    };
  };

  useEffect(() => {
    console.log('[Auth] Initializing auth, URL hash:', window.location.hash ? 'HAS HASH' : 'NO HASH');
    console.log('[Auth] Full URL:', window.location.href);

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      console.log('[Auth] onAuthStateChange fired:', event, 'session:', !!session, 'user:', session?.user?.email);
      setSession(session);
      setUser(formatUser(session?.user));
      setLoading(false);
    });

    const hasOAuthCallback = window.location.hash.includes('access_token') || 
                              window.location.hash.includes('error');
    console.log('[Auth] hasOAuthCallback:', hasOAuthCallback);

    if (!hasOAuthCallback) {
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        console.log('[Auth] getSession result:', !!session, 'user:', session?.user?.email, 'error:', error);
        setSession(session);
        setUser(formatUser(session?.user));
        setLoading(false);
      });
    } else {
      console.log('[Auth] Waiting for detectSessionInUrl to process OAuth tokens...');
    }

    const timeout = hasOAuthCallback ? setTimeout(() => {
      console.log('[Auth] Safety timeout fired, calling getSession...');
      supabase.auth.getSession().then(({ data: { session }, error }) => {
        console.log('[Auth] Timeout getSession result:', !!session, 'error:', error);
        setSession(session);
        setUser(formatUser(session?.user));
        setLoading(false);
      });
    }, 5000) : undefined;

    return () => {
      subscription.unsubscribe();
      if (timeout) clearTimeout(timeout);
    };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  const signInWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}`,
      }
    });
    if (error) console.error('Google login error:', error);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  };

  const value = {
    user,
    session,
    loading,
    signIn,
    signInWithGoogle,
    signOut,
  };

  return (
    <AuthContext.Provider value={value}>
      {/* Don't render the app until Supabase finishes checking who is logged in */}
      {!loading && children}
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
