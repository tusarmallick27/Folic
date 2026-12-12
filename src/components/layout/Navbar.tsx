import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { ArrowRight, LogOut, Menu, X } from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import { FOLIC_MOTION } from '../../design/tokens';
import { AuthModalMode, AuthSession, NavAuthModal } from './NavAuthModal';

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
  const [activeNavId, setActiveNavId] = useState<string>('home');
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<AuthModalMode>('signin');
  const [session, setSession] = useState<AuthSession | null>(null);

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
  }, []);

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

  const openAuthModal = (mode: AuthModalMode) => {
    setMobileOpen(false);
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const highlightedId = hoveredNavId ?? activeNavId;

  return (
    <>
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

        <div className="mx-auto flex h-[74px] max-w-[1280px] items-center justify-between gap-8 px-6 md:px-10">
          {/* Zone 1: Custom Brand Logo */}
          <a
            href="#hero"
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
              const isActive = activeNavId === item.id;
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

          {/* Zone 3: Sign In + Rounded Beige Get Started CTA */}
          <div className="flex items-center gap-4 shrink-0">
            <div className="hidden lg:flex items-center gap-5">
              {session ? (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-[#E8CEAA] whitespace-nowrap shrink-0 capitalize">
                    {session.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSession(null)}
                    aria-label="Sign out"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#B5C9A5]/25 px-3.5 text-xs font-medium text-[#F5F0E6]/85 transition-colors hover:border-[#E8CEAA] hover:text-[#F5F0E6] whitespace-nowrap shrink-0 cursor-pointer"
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
                    onClick={() => openAuthModal('signup')}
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

                {session ? (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-[#F5F0E6] capitalize">
                        {session.name}
                      </p>
                      <p className="text-xs text-[#B5C9A5]/80">{session.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSession(null)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E8CEAA]/40 px-4 text-xs font-medium text-[#F5F0E6] hover:bg-[#07382E] cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#B5C9A5]/30 bg-transparent px-5 text-sm font-medium text-[#F5F0E6] transition-colors hover:border-[#E8CEAA] hover:text-[#E8CEAA] cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => openAuthModal('signup')}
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

      <NavAuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newSession) => setSession(newSession)}
      />
    </>
  );
}
