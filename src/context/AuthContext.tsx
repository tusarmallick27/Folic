import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import {
  isSupabaseConfigured,
  sanitizeAvatarUrl,
  supabase,
  supabaseConfigMessage,
} from '../lib/supabase';
import type { SupportedLanguage, UserProfile } from '../types/folic';

export type AuthModalMode =
  | 'signin'
  | 'signup'
  | 'forgot'
  | 'reset';

export type AppRoute =
  | '/'
  | '/login'
  | '/dashboard'
  | '/reset-password'
  | '/auth/callback';

interface SignUpInput {
  fullName: string;
  email: string;
  password: string;
}

interface SignUpOutcome {
  needsEmailVerification: boolean;
  message: string;
}

interface ProfileUpdateInput {
  fullName: string;
  avatarUrl: string | null;
  preferredLanguage: SupportedLanguage;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  authLoading: boolean;
  isConfigured: boolean;
  configMessage: string | null;
  isPasswordRecovery: boolean;
  oauthError: string | null;
  clearOauthError: () => void;
  currentRoute: AppRoute;
  navigateToRoute: (route: AppRoute, options?: { replace?: boolean }) => void;
  authModalOpen: boolean;
  authModalMode: AuthModalMode;
  openAuthModal: (mode?: AuthModalMode, postAuthRoute?: AppRoute | null) => void;
  closeAuthModal: () => void;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (input: SignUpInput) => Promise<SignUpOutcome>;
  resendVerificationEmail: (email: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (newPassword: string) => Promise<void>;
  updateProfile: (input: ProfileUpdateInput) => Promise<void>;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/dashboard') return '/dashboard';
  if (clean === '/login') return '/login';
  if (clean === '/reset-password') return '/reset-password';
  if (clean === '/auth/callback') return '/auth/callback';
  return '/';
}

function mapSupabaseAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Authentication error.');
  if (/invalid login credentials/i.test(raw)) {
    return 'Incorrect email or password. Please check your credentials and try again.';
  }
  if (/email not confirmed/i.test(raw)) {
    return 'Your email address has not been verified yet. Please check your inbox for the confirmation link.';
  }
  if (/user already registered|already been registered/i.test(raw)) {
    return 'An account with this email already exists. Try signing in or resetting your password.';
  }
  if (/password should be at least/i.test(raw)) {
    return 'Password must be at least 6 characters long.';
  }
  if (/rate limit|too many requests|429/i.test(raw)) {
    return 'Too many authentication attempts. Please wait a moment and try again.';
  }
  if (/provider is not enabled|unsupported provider/i.test(raw)) {
    return 'Google sign-in is not enabled yet in the connected Supabase project settings.';
  }
  return raw;
}

function deriveFallbackProfile(user: User): UserProfile {
  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const rawName =
    (typeof meta.full_name === 'string' && meta.full_name.trim()) ||
    (typeof meta.name === 'string' && meta.name.trim()) ||
    (user.email ? user.email.split('@')[0].replace(/[._-]+/g, ' ') : 'FOLIC Reader');

  const rawAvatar =
    (typeof meta.avatar_url === 'string' && meta.avatar_url) ||
    (typeof meta.picture === 'string' && meta.picture) ||
    null;

  const lang = meta.preferred_language;
  const preferredLanguage: SupportedLanguage =
    lang === 'Spanish' ||
    lang === 'French' ||
    lang === 'German' ||
    lang === 'Japanese' ||
    lang === 'Hindi'
      ? lang
      : 'English';

  return {
    id: user.id,
    fullName: rawName,
    email: user.email ?? '',
    avatarUrl: sanitizeAvatarUrl(rawAvatar),
    preferredLanguage,
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(isSupabaseConfigured);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState<boolean>(false);
  const [oauthError, setOauthError] = useState<string | null>(null);
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(() =>
    normalizeRoute(window.location.pathname)
  );
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signin');
  const [pendingPostAuthRoute, setPendingPostAuthRoute] = useState<AppRoute | null>(null);

  const navigateToRoute = useCallback(
    (route: AppRoute, options?: { replace?: boolean }) => {
      setCurrentRoute(route);
      if (window.location.pathname !== route || window.location.search) {
        if (options?.replace) {
          window.history.replaceState({}, '', route);
        } else {
          window.history.pushState({}, '', route);
        }
      }
      if (route === '/dashboard') {
        requestAnimationFrame(() => {
          const el = document.getElementById('workspace');
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        });
      }
    },
    []
  );

  const loadUserProfile = useCallback(async (authUser: User) => {
    const fallback = deriveFallbackProfile(authUser);
    if (!supabase) {
      setProfile(fallback);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, avatar_url, preferred_language, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error || !data) {
        setProfile(fallback);
        return;
      }

      const lang = data.preferred_language;
      const preferredLanguage: SupportedLanguage =
        lang === 'Spanish' ||
        lang === 'French' ||
        lang === 'German' ||
        lang === 'Japanese' ||
        lang === 'Hindi'
          ? lang
          : 'English';

      setProfile({
        id: data.id,
        fullName: data.full_name || fallback.fullName,
        email: data.email || fallback.email,
        avatarUrl: sanitizeAvatarUrl(data.avatar_url) ?? fallback.avatarUrl,
        preferredLanguage,
        createdAt: data.created_at,
        updatedAt: data.updated_at,
      });
    } catch {
      setProfile(fallback);
    }
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentRoute(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Initialize Supabase session, handle OAuth/recovery URLs, and listen for auth events
  useEffect(() => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    let mounted = true;
    const client = supabase;

    const initAuth = async () => {
      try {
        const url = new URL(window.location.href);
        const errorDesc =
          url.searchParams.get('error_description') || url.searchParams.get('error');
        if (errorDesc) {
          if (mounted) {
            setOauthError(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
          }
        }

        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        if (hashParams.get('type') === 'recovery' || normalizeRoute(url.pathname) === '/reset-password') {
          if (hashParams.get('type') === 'recovery' && mounted) {
            setIsPasswordRecovery(true);
            setAuthModalMode('reset');
            setAuthModalOpen(true);
          }
        }

        const {
          data: { session: initialSession },
          error,
        } = await client.auth.getSession();

        if (error && mounted) {
          setOauthError(mapSupabaseAuthError(error));
        }

        if (!mounted) return;

        setSession(initialSession);
        setUser(initialSession?.user ?? null);

        if (initialSession?.user) {
          await loadUserProfile(initialSession.user);
        } else {
          setProfile(null);
        }

        const pathRoute = normalizeRoute(window.location.pathname);
        if (pathRoute === '/auth/callback') {
          if (initialSession?.user) {
            navigateToRoute('/dashboard', { replace: true });
          } else {
            navigateToRoute('/login', { replace: true });
            setAuthModalMode('signin');
            setAuthModalOpen(true);
          }
        } else if (pathRoute === '/login') {
          if (initialSession?.user) {
            navigateToRoute('/dashboard', { replace: true });
          } else {
            setAuthModalMode('signin');
            setAuthModalOpen(true);
          }
        } else if (pathRoute === '/reset-password') {
          setAuthModalMode('reset');
          setAuthModalOpen(true);
        }
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;

      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        setAuthModalMode('reset');
        setAuthModalOpen(true);
        navigateToRoute('/reset-password', { replace: true });
      }

      if (nextSession?.user) {
        loadUserProfile(nextSession.user).catch(() => {});
        if (event === 'SIGNED_IN' && window.location.pathname === '/auth/callback') {
          navigateToRoute('/dashboard', { replace: true });
        }
      } else {
        setProfile(null);
      }

      setAuthLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserProfile, navigateToRoute]);

  const openAuthModal = useCallback(
    (mode: AuthModalMode = 'signin', postAuthRoute: AppRoute | null = null) => {
      setAuthModalMode(mode);
      setPendingPostAuthRoute(postAuthRoute);
      setAuthModalOpen(true);
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingPostAuthRoute(null);
    if (window.location.pathname === '/login') {
      navigateToRoute('/', { replace: true });
    }
  }, [navigateToRoute]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }

      if (data.user) {
        await loadUserProfile(data.user);
      }

      const targetRoute = pendingPostAuthRoute ?? (currentRoute === '/login' ? '/dashboard' : null);
      setAuthModalOpen(false);
      setPendingPostAuthRoute(null);
      if (targetRoute) {
        navigateToRoute(targetRoute);
      }
    },
    [currentRoute, loadUserProfile, navigateToRoute, pendingPostAuthRoute]
  );

  const signUpWithEmail = useCallback(
    async ({ fullName, email, password }: SignUpInput): Promise<SignUpOutcome> => {
      if (!supabase) {
        throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
      }

      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();

      const { data, error } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }

      // Supabase returns an empty identities array when email confirmation is enabled and account already exists
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error(
          'An account with this email already exists. Try signing in or resetting your password.'
        );
      }

      if (data.session && data.user) {
        await loadUserProfile(data.user);
        setAuthModalOpen(false);
        if (pendingPostAuthRoute) {
          navigateToRoute(pendingPostAuthRoute);
          setPendingPostAuthRoute(null);
        }
        return {
          needsEmailVerification: false,
          message: 'Account created and signed in.',
        };
      }

      return {
        needsEmailVerification: true,
        message: `Verification link sent to ${trimmedEmail}. Please confirm your email address, then sign in.`,
      };
    },
    [loadUserProfile, navigateToRoute, pendingPostAuthRoute]
  );

  const resendVerificationEmail = useCallback(async (email: string) => {
    if (!supabase) {
      throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
    }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!supabase) {
      throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    if (!supabase) {
      throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, []);

  const updatePassword = useCallback(
    async (newPassword: string) => {
      if (!supabase) {
        throw new Error(supabaseConfigMessage ?? 'Supabase is not configured.');
      }
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }
      setIsPasswordRecovery(false);
      setAuthModalOpen(false);
      if (currentRoute === '/reset-password') {
        navigateToRoute('/dashboard', { replace: true });
      }
    },
    [currentRoute, navigateToRoute]
  );

  const updateProfile = useCallback(
    async ({ fullName, avatarUrl, preferredLanguage }: ProfileUpdateInput) => {
      if (!supabase || !user) {
        throw new Error('You must be signed in to update your profile.');
      }

      const safeName = fullName.trim();
      if (safeName.length < 2 || safeName.length > 120) {
        throw new Error('Full name must be between 2 and 120 characters.');
      }

      const rawAvatarTrimmed = avatarUrl?.trim() ?? '';
      const cleanAvatar = rawAvatarTrimmed ? sanitizeAvatarUrl(rawAvatarTrimmed) : null;
      if (rawAvatarTrimmed && !cleanAvatar) {
        throw new Error('Avatar URL must start with https:// or http://.');
      }

      const { error: dbError } = await supabase.from('profiles').upsert(
        {
          id: user.id,
          full_name: safeName,
          email: user.email ?? '',
          avatar_url: cleanAvatar,
          preferred_language: preferredLanguage,
        },
        { onConflict: 'id' }
      );

      if (dbError) {
        throw new Error(dbError.message || 'Could not update profile.');
      }

      await supabase.auth.updateUser({
        data: {
          full_name: safeName,
          avatar_url: cleanAvatar,
          preferred_language: preferredLanguage,
        },
      });

      setProfile((prev) => ({
        id: user.id,
        fullName: safeName,
        email: prev?.email || user.email || '',
        avatarUrl: cleanAvatar,
        preferredLanguage,
        createdAt: prev?.createdAt,
        updatedAt: new Date().toISOString(),
      }));
    },
    [user]
  );

  const refreshProfile = useCallback(async () => {
    if (user) {
      await loadUserProfile(user);
    }
  }, [loadUserProfile, user]);

  const signOut = useCallback(async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
    if (currentRoute === '/dashboard' || currentRoute === '/reset-password') {
      navigateToRoute('/', { replace: true });
    }
  }, [currentRoute, navigateToRoute]);

  const clearOauthError = useCallback(() => setOauthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      authLoading,
      isConfigured: isSupabaseConfigured,
      configMessage: supabaseConfigMessage,
      isPasswordRecovery,
      oauthError,
      clearOauthError,
      currentRoute,
      navigateToRoute,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithEmail,
      signUpWithEmail,
      resendVerificationEmail,
      signInWithGoogle,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      refreshProfile,
      signOut,
    }),
    [
      user,
      session,
      profile,
      authLoading,
      isPasswordRecovery,
      oauthError,
      clearOauthError,
      currentRoute,
      navigateToRoute,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      signInWithEmail,
      signUpWithEmail,
      resendVerificationEmail,
      signInWithGoogle,
      sendPasswordReset,
      updatePassword,
      updateProfile,
      refreshProfile,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }
  return ctx;
}
