import React, { Suspense, lazy, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowRight, Compass, FileText, Layers, Leaf } from 'lucide-react';
import type { SceneFocusMode } from '../three/BotanicalPaperCanvas';
import { FOLIC_MOTION } from '../../design/tokens';

const BotanicalPaperCanvas = lazy(() => import('../three/BotanicalPaperCanvas'));

const STAGE_VIEWS: Array<{
  id: SceneFocusMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'insights', label: 'Insights', icon: Layers },
  { id: 'botanical', label: 'Botanical', icon: Leaf },
];

function HeroStageLoadingState() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center rounded-3xl border border-[#B5C9A5]/15 bg-[#064D3B]/35 p-6 text-center"
      aria-label="Preparing 3D document studio"
    >
      <svg
        viewBox="0 0 180 180"
        className="h-36 w-36 opacity-80"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="36"
          y="34"
          width="88"
          height="112"
          rx="12"
          transform="rotate(-8 36 34)"
          fill="#8CA98A"
          fillOpacity="0.32"
        />
        <rect
          x="50"
          y="28"
          width="88"
          height="112"
          rx="12"
          fill="#FAF6ED"
          fillOpacity="0.92"
        />
        <rect x="66" y="48" width="42" height="5" rx="2.5" fill="#064D3B" />
        <rect x="66" y="64" width="56" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
        <rect x="66" y="75" width="48" height="4" rx="2" fill="#242722" fillOpacity="0.18" />
        <path
          d="M68 122C68 104 80 92 98 90C96 108 84 120 68 122Z"
          fill="#8CA98A"
          fillOpacity="0.35"
          stroke="#064D3B"
          strokeWidth="1.4"
        />
      </svg>
      <p className="mt-3 font-mono text-[11px] tracking-[0.16em] text-[#B5C9A5]/85">
        PREPARING FOLIO STAGE
      </p>
    </div>
  );
}

export function HeroFoundation() {
  const [focusMode, setFocusMode] = useState<SceneFocusMode>('overview');
  const heroRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const stageScrollY = useTransform(scrollYProgress, [0, 1], [0, 44]);
  const glowTopY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  const glowBottomY = useTransform(scrollYProgress, [0, 1], [0, 65]);

  const scrollToSection = (ids: string[]) => {
    for (const id of ids) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="relative w-full overflow-hidden botanical-dark-surface text-[#F5F0E6]"
    >
      {/* Subtle organic radial illumination with scroll depth */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowTopY }}
        className="pointer-events-none absolute -top-24 right-[-10%] h-[520px] w-[520px] rounded-full bg-[#8CA98A]/11 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        style={{ y: glowBottomY }}
        className="pointer-events-none absolute -bottom-32 left-[-8%] h-[420px] w-[420px] rounded-full bg-[#B87954]/11 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1280px] px-6 py-14 md:px-10 md:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Composition */}
          <div className="flex flex-col justify-center space-y-7 lg:col-span-6">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.05, ease: FOLIC_MOTION.easeEditorial }}
              className="text-xs font-semibold tracking-[0.2em] text-[#B5C9A5]"
            >
              AI-POWERED DOCUMENT INTELLIGENCE
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.14, ease: FOLIC_MOTION.easeEditorial }}
              className="font-display text-[clamp(2.55rem,4.7vw,4.25rem)] font-semibold leading-[1.05] tracking-tight text-[#F5F0E6]"
            >
              Your Documents.
              <span className="mt-1.5 block italic font-medium text-[#E8CEAA]">
                A Whole New Intelligence.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.24, ease: FOLIC_MOTION.easeEditorial }}
              className="max-w-[50ch] text-base leading-relaxed text-[#F5F0E6]/82 md:text-lg"
            >
              Transform lengthy documents into meaningful insights, clear answers, and actionable
              knowledge with intelligent AI.
            </motion.p>

            {/* Primary & Secondary Actions */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: FOLIC_MOTION.easeEditorial }}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <button
                type="button"
                onClick={() => scrollToSection(['features', 'capabilities'])}
                className="group inline-flex min-h-[48px] items-center gap-2.5 rounded-full bg-[#E8CEAA] px-7 py-3 text-sm font-semibold text-[#242722] shadow-[0_12px_30px_-10px_rgba(232,206,170,0.45)] transition-all duration-150 hover:-translate-y-[1px] hover:bg-[#F5F0E6] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
              >
                <span>Explore FOLIC</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
              </button>

              <button
                type="button"
                onClick={() => scrollToSection(['how-it-works', 'workspace'])}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full border border-[#B5C9A5]/35 bg-transparent px-6 py-3 text-sm font-medium text-[#F5F0E6] transition-all duration-150 hover:-translate-y-[1px] hover:border-[#E8CEAA] hover:text-[#E8CEAA] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
              >
                Discover How It Works
              </button>
            </motion.div>

            {/* Unboxed Editorial Capabilities Summary */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45, ease: FOLIC_MOTION.easeEditorial }}
              className="border-t border-[#B5C9A5]/18 pt-6"
            >
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#B5C9A5]/85">
                <span className="font-medium text-[#E8CEAA]">Instant PDF Synthesis</span>
                <span aria-hidden="true">·</span>
                <span>Verified Page Citations</span>
                <span aria-hidden="true">·</span>
                <span>Chapter Breakdowns</span>
                <span aria-hidden="true">·</span>
                <span>Flashcards &amp; Quizzes</span>
              </div>
            </motion.div>
          </div>

          {/* Right Immersive 3D Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: FOLIC_MOTION.easeEditorial }}
            style={{ y: stageScrollY }}
            className="relative flex flex-col lg:col-span-6"
          >
            <div className="relative h-[410px] w-full sm:h-[480px] lg:h-[560px]">
              <Suspense fallback={<HeroStageLoadingState />}>
                <BotanicalPaperCanvas focusMode={focusMode} />
              </Suspense>
            </div>

            {/* Compact Perspective Dock below 3D viewport */}
            <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B5C9A5]/16 bg-[#064D3B]/75 px-4 py-2.5">
              <span className="text-xs font-medium text-[#E8CEAA]/90">
                Scene Focus · <span className="text-[#F5F0E6]/75">Move pointer for parallax</span>
              </span>

              <div
                role="group"
                aria-label="Hero 3D scene perspective"
                className="flex flex-wrap items-center gap-1"
              >
                {STAGE_VIEWS.map((view) => {
                  const Icon = view.icon;
                  const active = focusMode === view.id;
                  return (
                    <button
                      key={view.id}
                      type="button"
                      onClick={() => setFocusMode(view.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#E8CEAA] text-[#242722]'
                          : 'text-[#F5F0E6]/78 hover:bg-[#07382E]/60 hover:text-[#F5F0E6]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{view.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
