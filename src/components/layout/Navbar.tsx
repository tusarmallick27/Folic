import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, LayoutDashboard, LogOut, Menu, User, X } from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import { FOLIC_MOTION } from '../../design/tokens';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  id: string;
  label: string;
  targetIds: string[];
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', targetIds: ['home', 'hero'] },
  { id: 'features', label: 'Features', targetIds: ['features', 'capabilities'] },
  { id: 'how-it-works', label: 'How It Works', targetIds: ['how-it-works', 'workspace'] },
  { id: 'use-cases', label: 'Use Cases', targetIds: ['use-cases', 'library'] },
  { id: 'about', label: 'About', targetIds: ['why-folic', 'about', 'footer'] },
];

export function Navbar() {
  const {
    user,
    profile,
    authLoading,
    currentRoute,
    navigateToRoute,
    openAuthModal,
    signOut,
  } = useAuth();

  const [activeNavId, setActiveNavId] = useState<string>('home');
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const { scrollYProgress } = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const resolveTarget = (targetIds: string[]): HTMLElement | null => {
      for (const id of targetIds) {
        const el = document.getElementById(id);
        if (el) return el;
      }
      if (targetIds.includes('about')) {
        return document.querySelector('footer');
      }
      return null;
    };

    const handleScroll = () => {
      const scrollY = window.scrollY;
      if (scrollY < 140) {
        setActiveNavId('home');
        return;
      }

      const probeY = scrollY + 180;
      let matched = 'home';
      for (const item of NAV_ITEMS) {
        const el = resolveTarget(item.targetIds);
        if (el && el.offsetTop <= probeY) {
          matched = item.id;
        }
      }
      setActiveNavId(matched);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentRoute]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const navigateToSection = (item: NavItem) => {
    setMobileOpen(false);
    setActiveNavId(item.id);

    if (currentRoute !== '/') {
      navigateToRoute('/');
      requestAnimationFrame(() => {
        if (item.id === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        for (const targetId of item.targetIds) {
          const el = document.getElementById(targetId);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return;
          }
        }
      });
      return;
    }

    if (item.id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    for (const targetId of item.targetIds) {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }

    if (item.id === 'about') {
      const footer = document.querySelector('footer');
      footer?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenDashboard = () => {
    setMobileOpen(false);
    if (user) {
      navigateToRoute('/dashboard');
    } else {
      openAuthModal('signin', '/dashboard');
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
      setMobileOpen(false);
    } finally {
      setSigningOut(false);
    }
  };

  const displayName =
    profile?.fullName ||
    user?.email?.split('@')[0] ||
    'FOLIC Reader';

  const highlightedId = hoveredNavId ?? activeNavId;

  return (
    <motion.header
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: FOLIC_MOTION.easeEditorial }}
      className="sticky top-0 z-40 w-full border-b border-[#B5C9A5]/18 bg-[#07382E] text-[#F5F0E6] shadow-[0_12px_36px_-14px_rgba(7,56,46,0.55)]"
    >
      {/* Minimal botanical hairline accent + scroll-linked progress */}
      <div className="relative h-[2px] w-full bg-[#064D3B]" aria-hidden="true">
        <div className="h-full w-full bg-gradient-to-r from-[#07382E] via-[#B5C9A5]/30 to-[#B87954]/35" />
        <motion.div
          style={{ scaleX: scrollScaleX }}
          className="absolute inset-0 origin-left bg-gradient-to-r from-[#B5C9A5] via-[#E8CEAA] to-[#B87954]"
        />
      </div>

      <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between gap-6 px-6 md:px-10">
        {/* Zone 1: Custom Brand Logo */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            navigateToSection(NAV_ITEMS[0]);
          }}
          aria-label="FOLIC — Knowledge, Beautifully Understood"
          className="whitespace-nowrap shrink-0 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
        >
          <FolicLogo variant="light" size="sm" />
        </a>

        {/* Zone 2: Primary Navigation Links with animated botanical indicator */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredNavId(null)}
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const isHighlighted = highlightedId === item.id;
            const isActive = activeNavId === item.id && currentRoute === '/';
            return (
              <a
                key={item.id}
                href={`#${item.targetIds[0]}`}
                onMouseEnter={() => setHoveredNavId(item.id)}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToSection(item);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA] ${
                  isHighlighted ? 'text-[#F5F0E6]' : 'text-[#F5F0E6]/74 hover:text-[#F5F0E6]'
                }`}
              >
                <span>{item.label}</span>
                {isHighlighted && (
                  <motion.span
                    layoutId="folic-nav-indicator"
                    transition={{ duration: 0.22, ease: FOLIC_MOTION.easeEditorial }}
                    className="absolute inset-x-0 -bottom-[2px] flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="h-[2px] w-full rounded-full bg-gradient-to-r from-[#B5C9A5] via-[#E8CEAA] to-[#B87954]" />
                  </motion.span>
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Auth & Dashboard Actions */}
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden lg:flex items-center gap-3.5">
            {authLoading ? (
              <div
                aria-label="Restoring session"
                className="h-9 w-36 animate-pulse rounded-full bg-[#064D3B]"
              />
            ) : user ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenDashboard}
                  className={`inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    currentRoute === '/dashboard'
                      ? 'bg-[#E8CEAA] text-[#242722]'
                      : 'border border-[#E8CEAA]/45 bg-[#064D3B] text-[#E8CEAA] hover:bg-[#E8CEAA] hover:text-[#242722]'
                  }`}
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                </button>

                <div className="flex items-center gap-2 rounded-full border border-[#B5C9A5]/20 bg-[#064D3B]/60 pl-1.5 pr-3 py-1">
                  {profile?.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={displayName}
                      className="h-6 w-6 rounded-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#E8CEAA] text-[#242722]">
                      <User className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <span className="max-w-[120px] truncate text-xs font-medium text-[#F5F0E6]">
                    {displayName}
                  </span>
                </div>

                <button
                  type="button"
                  disabled={signingOut}
                  onClick={handleSignOut}
                  aria-label="Sign out"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#B5C9A5]/25 px-3 text-xs font-medium text-[#F5F0E6]/85 transition-colors hover:border-[#E8CEAA] hover:text-[#F5F0E6] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => openAuthModal('signin')}
                  className="py-2 text-sm font-medium text-[#F5F0E6]/85 transition-colors duration-150 hover:text-[#E8CEAA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal('signup', '/dashboard')}
                  className="group/cta inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#E8CEAA] px-5 py-2 text-sm font-semibold text-[#242722] shadow-[0_8px_22px_-8px_rgba(232,206,170,0.5)] transition-all duration-150 hover:-translate-y-[1px] hover:bg-[#F5F0E6] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover/cta:translate-x-0.5" />
                </button>
              </>
            )}
          </div>

          {/* Mobile & Tablet Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#B5C9A5]/25 bg-[#064D3B]/60 text-[#F5F0E6] transition-colors hover:border-[#E8CEAA] hover:text-[#E8CEAA] lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Smooth Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: FOLIC_MOTION.easeEditorial }}
            className="overflow-hidden border-t border-[#B5C9A5]/15 bg-[#064D3B] lg:hidden"
          >
            <div className="mx-auto max-w-[1280px] space-y-5 px-6 py-6">
              <p className="font-display text-sm italic text-[#E8CEAA]">
                Knowledge, Beautifully Understood.
              </p>

              <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeNavId === item.id;
                  return (
                    <motion.a
                      key={item.id}
                      href={`#${item.targetIds[0]}`}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.2,
                        delay: idx * 0.035,
                        ease: FOLIC_MOTION.easeEditorial,
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateToSection(item);
                      }}
                      className={`flex min-h-[44px] items-center justify-between rounded-lg px-3 text-base font-medium transition-colors ${
                        isActive
                          ? 'bg-[#07382E] text-[#E8CEAA]'
                          : 'text-[#F5F0E6]/88 hover:bg-[#07382E]/55 hover:text-[#F5F0E6]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="font-mono text-xs tabular-nums text-[#B5C9A5]/70">
                        0{idx + 1}
                      </span>
                    </motion.a>
                  );
                })}
              </nav>

              <div className="h-px w-full bg-[#B5C9A5]/18" aria-hidden="true" />

              {authLoading ? (
                <div className="h-11 w-full animate-pulse rounded-full bg-[#07382E]/70" />
              ) : user ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {profile?.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={displayName}
                        className="h-9 w-9 rounded-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E8CEAA] text-[#242722]">
                        <User className="h-4 w-4" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F5F0E6]">{displayName}</p>
                      <p className="truncate text-xs text-[#B5C9A5]/80">
                        {profile?.email || user.email}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenDashboard}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-[#E8CEAA] px-4 text-xs font-semibold text-[#242722] cursor-pointer"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Dashboard</span>
                    </button>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={handleSignOut}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#E8CEAA]/40 px-4 text-xs font-medium text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('signin');
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#B5C9A5]/30 bg-transparent px-5 text-sm font-medium text-[#F5F0E6] transition-colors hover:border-[#E8CEAA] hover:text-[#E8CEAA] cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      openAuthModal('signup', '/dashboard');
                    }}
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-[#E8CEAA] px-5 text-sm font-semibold text-[#242722] transition-colors hover:bg-[#F5F0E6] cursor-pointer"
                  >
                    <span>Get Started</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
