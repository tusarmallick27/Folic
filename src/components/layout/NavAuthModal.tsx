import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  MailCheck,
  X,
} from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import { FOLIC_MOTION } from '../../design/tokens';
import { useAuth, type AuthModalMode } from '../../context/AuthContext';

export type { AuthModalMode };

function GoogleEmblem() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export function NavAuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    navigateToRoute,
    authLoading,
    isConfigured,
    configMessage,
    projectStatus,
    oauthError,
    clearOauthError,
    signInWithEmail,
    signUpWithEmail,
    resendVerificationEmail,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
  } = useAuth();

  const [mode, setMode] = useState<AuthModalMode>(authModalMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [resendingVerification, setResendingVerification] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [verificationEmailPending, setVerificationEmailPending] = useState<string | null>(null);

  useEffect(() => {
    if (authModalOpen) {
      setMode(authModalMode);
      setError(oauthError);
      setSuccessNotice(null);
      setVerificationEmailPending(null);
    }
  }, [authModalOpen, authModalMode, oauthError]);

  useEffect(() => {
    if (!authModalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting && !googleSubmitting) {
        clearOauthError();
        closeAuthModal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authModalOpen, submitting, googleSubmitting, clearOauthError, closeAuthModal]);

  const switchMode = (nextMode: AuthModalMode) => {
    setMode(nextMode);
    setError(null);
    setSuccessNotice(null);
    setVerificationEmailPending(null);
    clearOauthError();
  };

  const handleClose = () => {
    if (submitting || googleSubmitting) return;
    clearOauthError();
    closeAuthModal();
  };

  const handleGoogleAuth = async () => {
    setError(null);
    setSuccessNotice(null);
    setGoogleSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start Google sign-in.');
      setGoogleSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verificationEmailPending) return;
    setError(null);
    setResendingVerification(true);
    try {
      await resendVerificationEmail(verificationEmailPending);
      setSuccessNotice(
        `A fresh confirmation email was sent to ${verificationEmailPending}. Please check your inbox and spam folder.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend verification email.');
    } finally {
      setResendingVerification(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessNotice(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'reset') {
      if (password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please verify both fields.');
        return;
      }
      setSubmitting(true);
      try {
        await updatePassword(password);
        setPassword('');
        setConfirmPassword('');
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to update password.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await sendPasswordReset(trimmedEmail);
        setSuccessNotice(
          `Password reset link sent to ${trimmedEmail}. Follow the link in your email to choose a new password.`
        );
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to send reset email.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'signup' && trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(trimmedEmail, password);
        setPassword('');
      } else {
        const outcome = await signUpWithEmail({
          fullName: trimmedName,
          email: trimmedEmail,
          password,
        });
        setPassword('');
        if (outcome.needsEmailVerification) {
          setVerificationEmailPending(trimmedEmail);
          setSuccessNotice(outcome.message);
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setError(msg);
      if (/not been verified/i.test(msg)) {
        setVerificationEmailPending(trimmedEmail);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const titleText =
    mode === 'signin'
      ? 'Welcome back to FOLIC'
      : mode === 'signup'
        ? 'Create your reading archive'
        : mode === 'forgot'
          ? 'Reset your password'
          : 'Choose a new password';

  const subtitleText =
    mode === 'signin'
      ? 'Sign in to access your saved PDFs, chat history, summaries, flashcards, and quizzes.'
      : mode === 'signup'
        ? 'Create your private FOLIC account to store documents and study decks securely.'
        : mode === 'forgot'
          ? 'Enter your account email and we will send a secure password recovery link.'
          : 'Enter a new password for your FOLIC account.';

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="folic-auth-title"
        >
          {/* Scrim */}
          <div
            className="absolute inset-0 bg-[#07382E]/75"
            onClick={handleClose}
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: FOLIC_MOTION.easeEditorial }}
            className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-[#B5C9A5]/25 bg-[#F5F0E6] text-[#242722] shadow-[0_28px_70px_-18px_rgba(7,56,46,0.55)]"
          >
            {/* Deep Emerald Top Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#B5C9A5]/15 bg-[#07382E] px-6 py-5 text-[#F5F0E6]">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleClose();
                  navigateToRoute('/');
                }}
                aria-label="FOLIC — Return to homepage"
                className="rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                <FolicLogo variant="light" size="md" showTagline animated={false} />
              </a>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close authentication modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#F5F0E6]/75 transition-colors hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Loading or Unconfigured Supabase notice */}
              {!isConfigured && authLoading ? (
                <div
                  role="status"
                  className="mb-5 flex items-center gap-2.5 rounded-xl border border-[#064D3B]/20 bg-[#E8CEAA]/35 p-3.5 text-xs text-[#242722]"
                >
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#064D3B]" />
                  <span>Connecting to FOLIC authentication service...</span>
                </div>
              ) : (
                !isConfigured &&
                configMessage && (
                  <div
                    role="status"
                    className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#985A40]/35 bg-[#E8CEAA]/45 p-3.5 text-xs leading-relaxed text-[#242722]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#985A40]" />
                    <span>{configMessage}</span>
                  </div>
                )
              )}

              {/* Segmented Mode Switch for Sign In / Sign Up */}
              {(mode === 'signin' || mode === 'signup') && (
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-[#E8CEAA]/45 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signin'}
                    onClick={() => switchMode('signin')}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'signin'
                        ? 'bg-[#07382E] text-[#F5F0E6]'
                        : 'text-[#242722]/75 hover:text-[#242722]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-[#07382E] text-[#F5F0E6]'
                        : 'text-[#242722]/75 hover:text-[#242722]'
                    }`}
                  >
                    Get Started
                  </button>
                </div>
              )}

              {(mode === 'forgot' || mode === 'reset') && (
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#064D3B] hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Sign In</span>
                </button>
              )}

              <h2
                id="folic-auth-title"
                className="font-display text-2xl font-semibold text-[#242722]"
              >
                {titleText}
              </h2>
              <p className="mt-1 text-sm text-[#242722]/70">{subtitleText}</p>

              {/* Google OAuth Button */}
              {(mode === 'signin' || mode === 'signup') && (
                <>
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={!isConfigured || googleSubmitting || submitting}
                    className="mt-5 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-[#242722]/18 bg-[#FAF7F1] px-4 text-sm font-semibold text-[#242722] shadow-sm transition-colors hover:border-[#064D3B] hover:bg-white disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                  >
                    {googleSubmitting ? (
                      <Loader2 className="h-4 w-4 animate-spin text-[#064D3B]" />
                    ) : (
                      <GoogleEmblem />
                    )}
                    <span>
                      {googleSubmitting ? 'Connecting to Google...' : 'Continue with Google'}
                    </span>
                  </button>

                  {isConfigured && projectStatus?.googleProviderEnabled === false && (
                    <p className="mt-2 text-[11px] leading-relaxed text-[#985A40]">
                      Google OAuth is currently disabled in your Supabase project. Enable the Google
                      provider in Supabase Authentication settings to activate one-click Google sign-in.
                    </p>
                  )}

                  <div className="my-5 flex items-center gap-3" aria-hidden="true">
                    <div className="h-px flex-1 bg-[#242722]/12" />
                    <span className="font-mono text-[11px] uppercase tracking-wider text-[#242722]/50">
                      or continue with email
                    </span>
                    <div className="h-px flex-1 bg-[#242722]/12" />
                  </div>
                </>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {mode === 'signup' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="folic-name"
                      className="block text-xs font-medium text-[#242722]/80"
                    >
                      Full Name
                    </label>
                    <input
                      id="folic-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Clara Linwood"
                      className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] px-3.5 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                    />
                  </div>
                )}

                {mode !== 'reset' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="folic-email"
                      className="block text-xs font-medium text-[#242722]/80"
                    >
                      Email Address
                    </label>
                    <input
                      id="folic-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@institution.edu"
                      className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] px-3.5 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                    />
                  </div>
                )}

                {(mode === 'signin' || mode === 'signup' || mode === 'reset') && (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="folic-password"
                        className="block text-xs font-medium text-[#242722]/80"
                      >
                        {mode === 'reset' ? 'New Password' : 'Password'}
                      </label>
                      {mode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchMode('forgot')}
                          className="text-xs font-medium text-[#064D3B] hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="folic-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={
                          mode === 'signin' ? 'current-password' : 'new-password'
                        }
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] pl-3.5 pr-11 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-md text-[#242722]/55 hover:text-[#064D3B] cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {mode === 'reset' && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="folic-confirm-password"
                      className="block text-xs font-medium text-[#242722]/80"
                    >
                      Confirm New Password
                    </label>
                    <input
                      id="folic-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your new password"
                      className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] px-3.5 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                    />
                  </div>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-[#985A40]/35 bg-[#985A40]/10 p-3 text-xs font-medium text-[#985A40]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {successNotice && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-[#064D3B]/30 bg-[#8CA98A]/25 p-3 text-xs leading-relaxed text-[#064D3B]"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{successNotice}</span>
                  </div>
                )}

                {verificationEmailPending && (
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendingVerification}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#064D3B]/30 bg-[#FAF7F1] px-4 py-2.5 text-xs font-semibold text-[#064D3B] hover:bg-[#E8CEAA]/40 disabled:opacity-50 cursor-pointer"
                  >
                    <MailCheck className="h-3.5 w-3.5" />
                    <span>
                      {resendingVerification
                        ? 'Sending verification email...'
                        : 'Resend verification email'}
                    </span>
                  </button>
                )}

                <button
                  type="submit"
                  disabled={!isConfigured || submitting || googleSubmitting}
                  className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#064D3B] px-6 text-sm font-semibold text-[#F5F0E6] transition-all duration-150 hover:bg-[#07382E] active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-55 cursor-pointer"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>
                    {submitting
                      ? 'Please wait...'
                      : mode === 'signin'
                        ? 'Sign In to FOLIC'
                        : mode === 'signup'
                          ? 'Create Account'
                          : mode === 'forgot'
                            ? 'Send Reset Link'
                            : 'Save New Password'}
                  </span>
                  {!submitting && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
