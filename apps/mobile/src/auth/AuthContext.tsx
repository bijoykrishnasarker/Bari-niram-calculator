import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { AppState, type AppStateStatus } from 'react-native';
import {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { hasSupabaseConfig } from '../config';
import { supabase } from '../lib/supabase';

type AuthContextValue = {
  configured: boolean;
  loading: boolean;
  session: Session | null;
  signIn(email: string, password: string): Promise<void>;
  signInWithGoogle(): Promise<void>;
  signUp(email: string, password: string): Promise<void>;
  resetPassword(email: string): Promise<void>;
  signOut(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function handleAuthLink(url: string): Promise<void> {
  if (!supabase) return;

  const parsed = new URL(url);
  const code = parsed.searchParams.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) throw error;
    return;
  }

  const hash = url.includes('#') ? url.split('#')[1] : '';
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
  }
}

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setLoading(false);
      return;
    }

    let mounted = true;
    void client.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setLoading(false);
      }
    });

    const { data: listener } = client.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession);
        setLoading(false);
      },
    );

    const handleAppState = (state: AppStateStatus) => {
      if (state === 'active') {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    };
    const appStateListener = AppState.addEventListener(
      'change',
      handleAppState,
    );

    void Linking.getInitialURL().then((url) => {
      if (url) void handleAuthLink(url);
    });
    const linkListener = Linking.addEventListener('url', ({ url }) => {
      void handleAuthLink(url);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
      appStateListener.remove();
      linkListener.remove();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      configured: hasSupabaseConfig,
      loading,
      session,
      async signIn(email, password) {
        const cleanEmail = email.trim().toLowerCase();
        const isDemoAccount =
          (cleanEmail === 'likhonsarker0181@gmail.com' &&
            password === 'passlikhon122345') ||
          (cleanEmail === 'bijoysarker0171@gmail.com' &&
            password === 'pass12345');

        if (!supabase) {
          if (isDemoAccount) {
            setSession({
              access_token: 'demo-local-token',
              refresh_token: 'demo-local-refresh',
              token_type: 'bearer',
              expires_in: 3600,
              user: {
                id: 'demo-local-user',
                aud: 'authenticated',
                role: 'authenticated',
                email: cleanEmail,
                app_metadata: {},
                user_metadata: {
                  full_name:
                    cleanEmail === 'bijoysarker0171@gmail.com'
                      ? 'Bijoy Sarker'
                      : 'Likhon Sarker',
                },
                created_at: new Date().toISOString(),
              },
            } as Session);
            return;
          }
          throw new Error('Supabase কনফিগার করা হয়নি।');
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          if (isDemoAccount) {
            setSession({
              access_token: 'demo-local-token',
              refresh_token: 'demo-local-refresh',
              token_type: 'bearer',
              expires_in: 3600,
              user: {
                id: 'demo-local-user',
                aud: 'authenticated',
                role: 'authenticated',
                email: cleanEmail,
                app_metadata: {},
                user_metadata: {
                  full_name:
                    cleanEmail === 'bijoysarker0171@gmail.com'
                      ? 'Bijoy Sarker'
                      : 'Likhon Sarker',
                },
                created_at: new Date().toISOString(),
              },
            } as Session);
            return;
          }
          const msg = error.message.toLowerCase();
          if (msg.includes('invalid login credentials')) {
            throw new Error(
              'ইমেইল বা পাসওয়ার্ড সঠিক নয়! নতুন ব্যবহারকারী হলে "নতুন অ্যাকাউন্ট" থেকে সাইন আপ করুন।',
            );
          }
          if (msg.includes('email not confirmed')) {
            throw new Error(
              'আপনার ইমেইল এখনো যাচাই করা হয়নি। ইনবক্সের লিংকে ক্লিক করে যাচাই করুন।',
            );
          }
          throw error;
        }
      },
      async signInWithGoogle() {
        if (!supabase) throw new Error('Supabase কনফিগার করা হয়নি।');
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: Linking.createURL('auth/callback'),
            skipBrowserRedirect: true,
          },
        });
        if (error) throw error;
        if (!data?.url) {
          throw new Error('Google লগইন লিংক পাওয়া যায়নি।');
        }
        await Linking.openURL(data.url);
      },
      async signUp(email, password) {
        if (!supabase) throw new Error('Supabase কনফিগার করা হয়নি।');
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: Linking.createURL('auth/callback'),
          },
        });
        if (error) {
          const msg = error.message.toLowerCase();
          if (msg.includes('already registered')) {
            throw new Error('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।');
          }
          if (msg.includes('rate limit') || msg.includes('seconds')) {
            throw new Error('অনেকবার চেষ্টা করা হয়েছে, কিছুক্ষণ পর আবার চেষ্টা করুন।');
          }
          throw error;
        }
        if (
          data?.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          throw new Error('এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে। লগইন করুন।');
        }
      },
      async resetPassword(email) {
        if (!supabase) throw new Error('Supabase is not configured.');
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: Linking.createURL('auth/reset-password'),
          },
        );
        if (error) throw error;
      },
      async signOut() {
        setSession(null);
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
    }),
    [loading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }
  return value;
}
