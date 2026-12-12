import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpenCheck,
  FolderKanban,
  Globe2,
  GraduationCap,
  Layers,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { EditorialKicker } from '../ui/Primitives';

const WhyFolicCanvas = lazy(() => import('../three/WhyFolicCanvas'));

function WhyFolicLoadingChamber() {
  return (
    <div
      className="flex h-full w-full flex-col items-center justify-center p-6 text-center"
      aria-label="Loading 3D document stack"
    >
      <svg viewBox="0 0 180 180" className="h-32 w-32 opacity-80" fill="none" aria-hidden="true">
        <rect x="34" y="46" width="96" height="106" rx="12" transform="rotate(-7 34 46)" fill="#8CA98A" fillOpacity="0.45" />
        <rect x="44" y="38" width="96" height="106" rx="12" fill="#E8CEAA" />
        <rect x="50" y="32" width="96" height="106" rx="12" fill="#FAF6ED" />
        <rect x="66" y="54" width="46" height="5" rx="2.5" fill="#064D3B" />
        <rect x="66" y="70" width="64" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
        <rect x="66" y="82" width="52" height="4" rx="2" fill="#242722" fillOpacity="0.16" />
      </svg>
      <p className="mt-2 font-mono text-[11px] tracking-[0.14em] text-[#B5C9A5]/80">
        PREPARING STACK
      </p>
    </div>
  );
}

interface DifferentiationPoint {
  index: number;
  code: string;
  title: string;
  detail: string;
  surfaceClass: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const DIFFERENTIATORS: DifferentiationPoint[] = [
  {
    index: 0,
    code: '01',
    title: 'Document-grounded AI answers',
    detail:
      'Responses are anchored directly in your uploaded PDF text rather than generic web guesswork.',
    surfaceClass: 'bg-[#064D3B] text-[#F5F0E6] border-[#B5C9A5]/22',
    icon: Layers,
  },
  {
    index: 1,
    code: '02',
    title: 'Page-level source citations',
    detail:
      'Click any supporting excerpt to jump straight to the exact PDF page where it appears.',
    surfaceClass: 'bg-[#FAF7F1] text-[#242722] border-[#242722]/12',
    icon: BookOpenCheck,
  },
  {
    index: 2,
    code: '03',
    title: 'Intelligent document search',
    detail:
      'Scan extracted content across pages with instant match counts and direct page navigation.',
    surfaceClass: 'bg-[#8CA98A]/35 text-[#242722] border-[#064D3B]/15',
    icon: Search,
  },
  {
    index: 3,
    code: '04',
    title: 'Organized document library',
    detail:
      'Keep active PDFs, recent reads, and per-document chat threads neatly separated in one sidebar.',
    surfaceClass: 'bg-[#E8CEAA]/65 text-[#242722] border-[#985A40]/18',
    icon: FolderKanban,
  },
  {
    index: 4,
    code: '05',
    title: 'AI-powered learning tools',
    detail:
      'Turn dense chapters into structured summaries, interactive quizzes, and active-recall flashcards.',
    surfaceClass: 'bg-[#FAF7F1] text-[#242722] border-[#242722]/12',
    icon: GraduationCap,
  },
  {
    index: 5,
    code: '06',
    title: 'Multilingual explanations',
    detail:
      'Read documents in their original language while asking questions and receiving explanations in your own.',
    surfaceClass: 'bg-[#B87954]/22 text-[#242722] border-[#985A40]/20',
    icon: Globe2,
  },
  {
    index: 6,
    code: '07',
    title: 'Secure document handling',
    detail:
      'Uploaded files stay in your session while AI requests pass safely through server-side routes.',
    surfaceClass: 'bg-[#07382E] text-[#F5F0E6] border-[#B5C9A5]/20',
    icon: ShieldCheck,
  },
  {
    index: 7,
    code: '08',
    title: 'Responsive workspace',
    detail:
      'Switch smoothly between full desktop reading columns and focused mobile document or chat views.',
    surfaceClass: 'bg-[#E8CEAA]/65 text-[#242722] border-[#985A40]/18',
    icon: Smartphone,
  },
];

export function WhyFolicSection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '450px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const leftItems = DIFFERENTIATORS.slice(0, 4);
  const rightItems = DIFFERENTIATORS.slice(4, 8);
  const activeItem =
    activeIndex !== null ? DIFFERENTIATORS[activeIndex] : DIFFERENTIATORS[0];

  const renderFeatureIndicator = (item: DifferentiationPoint, delayOffset: number) => {
    const Icon = item.icon;
    const isActive = activeIndex === item.index;

    return (
      <motion.button
        key={item.code}
        type="button"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.5,
          delay: delayOffset,
          ease: FOLIC_MOTION.easeEditorial,
        }}
        onMouseEnter={() => setActiveIndex(item.index)}
        onFocus={() => setActiveIndex(item.index)}
        onClick={() => setActiveIndex(item.index)}
        aria-pressed={isActive}
        className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064D3B] ${
          item.surfaceClass
        } ${
          isActive
            ? 'ring-2 ring-[#B87954] shadow-[0_18px_36px_-16px_rgba(7,56,46,0.28)] -translate-y-0.5'
            : 'hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-16px_rgba(7,56,46,0.2)]'
        }`}
      >
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors ${
            item.surfaceClass.includes('text-[#F5F0E6]')
              ? 'border-[#E8CEAA]/35 bg-[#07382E] text-[#E8CEAA]'
              : 'border-[#064D3B]/18 bg-[#FAF7F1] text-[#064D3B]'
          }`}
        >
          <Icon className="h-4.5 w-4.5" strokeWidth={1.7} />
        </div>

        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-semibold tabular-nums opacity-70">
              {item.code}
            </span>
            <h3 className="font-display text-base font-semibold leading-snug">
              {item.title}
            </h3>
          </div>
          <p className="text-xs leading-relaxed opacity-82">{item.detail}</p>
        </div>
      </motion.button>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="why-folic"
      aria-label="Why Choose FOLIC"
      className="relative w-full bg-[#F5F0E6] paper-grain py-16 md:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="space-y-3">
            <EditorialKicker index="07" label="Why Choose FOLIC" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl lg:text-[2.7rem]">
              Built for Grounded Understanding
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#242722]/76 md:text-base">
            Every design and engineering decision in FOLIC keeps your focus on verifiable source
            material rather than ungrounded summaries.
          </p>
        </motion.div>

        {/* Composition: Flanking Indicators + Central 3D Stack */}
        <div className="relative grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-5">
          {/* Left 4 Feature Indicators */}
          <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {leftItems.map((item, idx) => renderFeatureIndicator(item, idx * 0.07))}
          </div>

          {/* Central Dimensional 3D Stack + Animated SVG Connecting Lines */}
          <div className="relative flex flex-col items-center justify-center lg:col-span-4">
            {/* Animated Connector Lines on Desktop */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
              viewBox="0 0 400 440"
              fill="none"
            >
              {[80, 175, 265, 360].map((y, idx) => (
                <React.Fragment key={y}>
                  <motion.path
                    d={`M 0 ${y} C 60 ${y}, 85 220, 145 220`}
                    stroke={activeIndex === idx ? '#B87954' : '#064D3B'}
                    strokeOpacity={activeIndex === idx ? 0.75 : 0.22}
                    strokeWidth={activeIndex === idx ? 2 : 1.25}
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.15 + idx * 0.08,
                      ease: FOLIC_MOTION.easeEditorial,
                    }}
                  />
                  <motion.path
                    d={`M 400 ${y} C 340 ${y}, 315 220, 255 220`}
                    stroke={activeIndex === idx + 4 ? '#B87954' : '#064D3B'}
                    strokeOpacity={activeIndex === idx + 4 ? 0.75 : 0.22}
                    strokeWidth={activeIndex === idx + 4 ? 2 : 1.25}
                    strokeDasharray="4 4"
                    initial={{ pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                      duration: 0.9,
                      delay: 0.2 + idx * 0.08,
                      ease: FOLIC_MOTION.easeEditorial,
                    }}
                  />
                </React.Fragment>
              ))}
            </svg>

            {/* Central Deep Emerald Botanical Chamber housing the 3D Stack */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.72, ease: FOLIC_MOTION.easeEditorial }}
              className="relative z-10 flex w-full flex-col overflow-hidden rounded-[28px] border border-[#B5C9A5]/25 botanical-dark-surface shadow-[0_28px_64px_-22px_rgba(7,56,46,0.48)]"
            >
              <div className="h-[340px] w-full sm:h-[380px]">
                {shouldLoad3D ? (
                  <Suspense fallback={<WhyFolicLoadingChamber />}>
                    <WhyFolicCanvas activeIndex={activeIndex} />
                  </Suspense>
                ) : (
                  <WhyFolicLoadingChamber />
                )}
              </div>

              <div className="border-t border-[#B5C9A5]/15 bg-[#064D3B]/90 px-5 py-3.5 text-[#F5F0E6]">
                <p className="font-mono text-[11px] tabular-nums text-[#E8CEAA]">
                  {activeItem.code} · {activeItem.title}
                </p>
                <p className="mt-0.5 text-xs text-[#F5F0E6]/82">{activeItem.detail}</p>
              </div>
            </motion.div>
          </div>

          {/* Right 4 Feature Indicators */}
          <div className="relative z-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1">
            {rightItems.map((item, idx) => renderFeatureIndicator(item, 0.1 + idx * 0.07))}
          </div>
        </div>
      </div>
    </section>
  );
}
