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
  ensureSupabaseClient,
  getIsSupabaseConfigured,
  getSupabaseClient,
  getSupabaseConfigMessage,
  sanitizeAvatarUrl,
} from '../lib/supabase';
import {
  fetchSupabaseProjectStatus,
  type SupabaseProjectStatus,
} from '../services/folicRepository';
import type { SupportedLanguage, UserProfile } from '../types/folic';

export type AuthModalMode =
  | 'signin'
  | 'signup'
  | 'forgot'
  | 'reset';

export type AppRoute =
  | '/'
  | '/login'
  | '/signup'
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
  projectStatus: SupabaseProjectStatus | null;
  refreshProjectStatus: () => Promise<void>;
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
  if (clean === '/signup') return '/signup';
  if (clean === '/reset-password') return '/reset-password';
  if (clean === '/auth/callback') return '/auth/callback';
  return '/';
}

function getAuthRedirectUrl(path: '/auth/callback' | '/reset-password'): string {
  return `${window.location.origin}${path}`;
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
    return 'Google sign-in is disabled in your Supabase project. Enable Google under Authentication -> Providers in your Supabase Dashboard and add the callback URL.';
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
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isConfigured, setIsConfigured] = useState<boolean>(getIsSupabaseConfigured);
  const [configMessage, setConfigMessage] = useState<string | null>(getSupabaseConfigMessage);
  const [projectStatus, setProjectStatus] = useState<SupabaseProjectStatus | null>(null);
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
      if (window.location.pathname !== route || window.location.search || window.location.hash) {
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
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        });
      }
    },
    []
  );

  const refreshProjectStatus = useCallback(async () => {
    const status = await fetchSupabaseProjectStatus();
    if (status) {
      setProjectStatus(status);
    }
  }, []);

  const loadUserProfile = useCallback(async (authUser: User) => {
    const fallback = deriveFallbackProfile(authUser);
    const client = getSupabaseClient();
    if (!client) {
      setProfile(fallback);
      return;
    }

    try {
      const { data, error } = await client
        .from('profiles')
        .select('id, full_name, email, avatar_url, preferred_language, created_at, updated_at')
        .eq('id', authUser.id)
        .maybeSingle();

      if (error) {
        setProfile(fallback);
        return;
      }

      if (!data) {
        // Ensure a matching row exists in public.profiles for authenticated users
        const { data: inserted } = await client
          .from('profiles')
          .upsert(
            {
              id: authUser.id,
              full_name: fallback.fullName,
              email: fallback.email,
              avatar_url: fallback.avatarUrl,
              preferred_language: fallback.preferredLanguage,
            },
            { onConflict: 'id' }
          )
          .select('id, full_name, email, avatar_url, preferred_language, created_at, updated_at')
          .maybeSingle();

        if (inserted) {
          setProfile({
            id: inserted.id,
            fullName: inserted.full_name || fallback.fullName,
            email: inserted.email || fallback.email,
            avatarUrl: sanitizeAvatarUrl(inserted.avatar_url) ?? fallback.avatarUrl,
            preferredLanguage: fallback.preferredLanguage,
            createdAt: inserted.created_at,
            updatedAt: inserted.updated_at,
          });
          return;
        }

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
      const nextRoute = normalizeRoute(window.location.pathname);
      setCurrentRoute(nextRoute);
      if (nextRoute === '/login' && !user) {
        setAuthModalMode('signin');
        setAuthModalOpen(true);
      } else if (nextRoute === '/signup' && !user) {
        setAuthModalMode('signup');
        setAuthModalOpen(true);
      } else if (nextRoute === '/reset-password') {
        setAuthModalMode('reset');
        setAuthModalOpen(true);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [user]);

  // Bootstrap Supabase client (build-time or runtime secrets), restore session, and subscribe
  useEffect(() => {
    let mounted = true;
    let unsubscribe: (() => void) | null = null;

    const initAuth = async () => {
      try {
        const bootstrap = await ensureSupabaseClient();
        if (!mounted) return;

        setIsConfigured(bootstrap.configured);
        setConfigMessage(bootstrap.configMessage);

        fetchSupabaseProjectStatus()
          .then((status) => {
            if (mounted && status) {
              setProjectStatus(status);
            }
          })
          .catch(() => {});

        const client = bootstrap.client;
        if (!client) {
          const pathRoute = normalizeRoute(window.location.pathname);
          if (pathRoute === '/login') {
            setAuthModalMode('signin');
            setAuthModalOpen(true);
          } else if (pathRoute === '/signup') {
            setAuthModalMode('signup');
            setAuthModalOpen(true);
          }
          return;
        }

        const url = new URL(window.location.href);
        const errorDesc =
          url.searchParams.get('error_description') || url.searchParams.get('error');
        if (errorDesc && mounted) {
          setOauthError(decodeURIComponent(errorDesc.replace(/\+/g, ' ')));
        }

        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
        if (
          hashParams.get('type') === 'recovery' ||
          normalizeRoute(url.pathname) === '/reset-password'
        ) {
          if (hashParams.get('type') === 'recovery' && mounted) {
            setIsPasswordRecovery(true);
            setAuthModalMode('reset');
            setAuthModalOpen(true);
          }
        }

        // Attach listener before getSession so no PKCE / recovery event is ever missed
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
            const currentPath = normalizeRoute(window.location.pathname);
            if (
              event === 'SIGNED_IN' &&
              (currentPath === '/auth/callback' ||
                currentPath === '/login' ||
                currentPath === '/signup')
            ) {
              setAuthModalOpen(false);
              navigateToRoute('/dashboard', { replace: true });
            }
          } else {
            setProfile(null);
          }

          setAuthLoading(false);
        });

        unsubscribe = () => subscription.unsubscribe();

        // getSession awaits any in-flight PKCE ?code= exchange initiated during client creation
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
        } else if (pathRoute === '/login' || pathRoute === '/signup') {
          if (initialSession?.user) {
            navigateToRoute('/dashboard', { replace: true });
          } else {
            setAuthModalMode(pathRoute === '/signup' ? 'signup' : 'signin');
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

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [loadUserProfile, navigateToRoute]);

  const openAuthModal = useCallback(
    (mode: AuthModalMode = 'signin', postAuthRoute: AppRoute | null = null) => {
      setAuthModalMode(mode);
      setPendingPostAuthRoute(postAuthRoute);
      setAuthModalOpen(true);

      if (!getIsSupabaseConfigured()) {
        ensureSupabaseClient()
          .then((bootstrap) => {
            setIsConfigured(bootstrap.configured);
            setConfigMessage(bootstrap.configMessage);
            if (bootstrap.configured) {
              fetchSupabaseProjectStatus()
                .then((status) => {
                  if (status) setProjectStatus(status);
                })
                .catch(() => {});
            }
          })
          .catch(() => {});
      }
    },
    []
  );

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
    setPendingPostAuthRoute(null);
    const currentPath = normalizeRoute(window.location.pathname);
    if (currentPath === '/login' || currentPath === '/signup') {
      navigateToRoute('/', { replace: true });
    }
  }, [navigateToRoute]);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
      if (!client) {
        throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
      }

      const { data, error } = await client.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }

      if (data.user) {
        await loadUserProfile(data.user);
      }

      const targetRoute = pendingPostAuthRoute ?? '/dashboard';
      setAuthModalOpen(false);
      setPendingPostAuthRoute(null);
      navigateToRoute(targetRoute);
    },
    [loadUserProfile, navigateToRoute, pendingPostAuthRoute]
  );

  const signUpWithEmail = useCallback(
    async ({ fullName, email, password }: SignUpInput): Promise<SignUpOutcome> => {
      const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
      if (!client) {
        throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
      }

      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();

      const { data, error } = await client.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl('/auth/callback'),
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error(
          'An account with this email already exists. Try signing in or resetting your password.'
        );
      }

      if (data.session && data.user) {
        await loadUserProfile(data.user);
        const targetRoute = pendingPostAuthRoute ?? '/dashboard';
        setAuthModalOpen(false);
        setPendingPostAuthRoute(null);
        navigateToRoute(targetRoute);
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
    const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
    if (!client) {
      throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
    }
    const { error } = await client.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: getAuthRedirectUrl('/auth/callback'),
      },
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
    if (!client) {
      throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
    }

    if (projectStatus?.googleProviderEnabled === false) {
      throw new Error(
        'Google OAuth is currently disabled in your Supabase project. Enable Google under Authentication -> Providers in Supabase Dashboard and add your redirect URL.'
      );
    }

    const { error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getAuthRedirectUrl('/auth/callback'),
        queryParams: {
          access_type: 'offline',
          prompt: 'select_account',
        },
      },
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, [projectStatus?.googleProviderEnabled]);

  const sendPasswordReset = useCallback(async (email: string) => {
    const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
    if (!client) {
      throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
    }
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: getAuthRedirectUrl('/reset-password'),
    });
    if (error) {
      throw new Error(mapSupabaseAuthError(error));
    }
  }, []);

  const updatePassword = useCallback(
    async (newPassword: string) => {
      const client = getSupabaseClient() ?? (await ensureSupabaseClient()).client;
      if (!client) {
        throw new Error(getSupabaseConfigMessage() ?? 'Supabase is not configured.');
      }
      const { error } = await client.auth.updateUser({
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
      const client = getSupabaseClient();
      if (!client || !user) {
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

      const { error: dbError } = await client.from('profiles').upsert(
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

      await client.auth.updateUser({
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
    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.auth.signOut();
      if (error) {
        throw new Error(mapSupabaseAuthError(error));
      }
    }
    setSession(null);
    setUser(null);
    setProfile(null);
    setIsPasswordRecovery(false);
    setAuthModalMode('signin');
    setAuthModalOpen(true);
    navigateToRoute('/login', { replace: true });
  }, [navigateToRoute]);

  const clearOauthError = useCallback(() => setOauthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      authLoading,
      isConfigured,
      configMessage,
      projectStatus,
      refreshProjectStatus,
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
      isConfigured,
      configMessage,
      projectStatus,
      refreshProjectStatus,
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
