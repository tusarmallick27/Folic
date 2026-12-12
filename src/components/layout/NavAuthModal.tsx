import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Eye, EyeOff, X } from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import { FOLIC_MOTION } from '../../design/tokens';

export type AuthModalMode = 'signin' | 'signup';

export interface AuthSession {
  name: string;
  email: string;
}

interface NavAuthModalProps {
  isOpen: boolean;
  initialMode: AuthModalMode;
  onClose: () => void;
  onAuthenticated: (session: AuthSession) => void;
}

export function NavAuthModal({
  isOpen,
  initialMode,
  onClose,
  onAuthenticated,
}: NavAuthModalProps) {
  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError(null);
    }
  }, [isOpen, initialMode]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (mode === 'signup' && trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const derivedName =
      mode === 'signup'
        ? trimmedName
        : trimmedEmail.split('@')[0].replace(/[._-]+/g, ' ');

    onAuthenticated({
      name: derivedName,
      email: trimmedEmail,
    });
    setPassword('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
            onClick={onClose}
            aria-hidden="true"
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.24, ease: FOLIC_MOTION.easeEditorial }}
            className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-[#B5C9A5]/25 bg-[#F5F0E6] text-[#242722] shadow-[0_28px_70px_-18px_rgba(7,56,46,0.55)]"
          >
            {/* Deep Emerald Top Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#B5C9A5]/15 bg-[#07382E] px-6 py-5 text-[#F5F0E6]">
              <div className="space-y-1">
                <FolicLogo variant="light" size="sm" animated={false} />
                <p className="text-xs text-[#E8CEAA]">
                  Knowledge, Beautifully Understood.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close authentication modal"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#F5F0E6]/75 transition-colors hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6">
              {/* Segmented Mode Switch */}
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#E8CEAA]/45 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'signin'}
                  onClick={() => {
                    setMode('signin');
                    setError(null);
                  }}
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
                  onClick={() => {
                    setMode('signup');
                    setError(null);
                  }}
                  className={`min-h-[40px] rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    mode === 'signup'
                      ? 'bg-[#07382E] text-[#F5F0E6]'
                      : 'text-[#242722]/75 hover:text-[#242722]'
                  }`}
                >
                  Get Started
                </button>
              </div>

              <h2
                id="folic-auth-title"
                className="font-display text-2xl font-semibold text-[#242722]"
              >
                {mode === 'signin' ? 'Welcome back to FOLIC' : 'Create your reading archive'}
              </h2>
              <p className="mt-1 text-sm text-[#242722]/70">
                {mode === 'signin'
                  ? 'Access your saved PDF summaries, citations, and study decks.'
                  : 'Start turning dense research papers into clear, structured notes.'}
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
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
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Clara Linwood"
                      className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] px-3.5 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                    />
                  </div>
                )}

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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@institution.edu"
                    className="h-11 w-full rounded-lg border border-[#242722]/18 bg-[#FAF7F1] px-3.5 text-sm text-[#242722] placeholder:text-[#242722]/40 focus:border-[#064D3B] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="folic-password"
                    className="block text-xs font-medium text-[#242722]/80"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="folic-password"
                      type={showPassword ? 'text' : 'password'}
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

                {error && (
                  <p role="alert" className="text-xs font-medium text-[#985A40]">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="mt-2 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#064D3B] px-6 text-sm font-semibold text-[#F5F0E6] transition-all duration-150 hover:bg-[#07382E] active:translate-y-[1px] cursor-pointer"
                >
                  <span>{mode === 'signin' ? 'Sign In to FOLIC' : 'Get Started'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
