import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import {
  ArrowUpRight,
  BookOpenCheck,
  FileText,
  Layers,
  MessageSquareText,
  X,
} from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';

interface IntelligencePillar {
  id: string;
  index: string;
  title: string;
  description: string;
  detailText: string;
  targetAnchor: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const INTELLIGENCE_PILLARS: IntelligencePillar[] = [
  {
    id: 'document-chat',
    index: '01',
    title: 'DOCUMENT CHAT',
    description: 'Ask questions and receive intelligent document-based answers.',
    detailText:
      'Query dense technical papers, contracts, or textbooks in natural language with grounded, context-aware responses.',
    targetAnchor: 'workspace',
    icon: MessageSquareText,
  },
  {
    id: 'smart-summaries',
    index: '02',
    title: 'SMART SUMMARIES',
    description: 'Understand lengthy content through structured summaries.',
    detailText:
      'Distill hundred-page PDFs into executive briefs, chapter-by-chapter breakdowns, and key conceptual takeaways.',
    targetAnchor: 'capabilities',
    icon: FileText,
  },
  {
    id: 'intelligent-learning',
    index: '03',
    title: 'INTELLIGENT LEARNING',
    description: 'Create quizzes and flashcards from your documents.',
    detailText:
      'Automatically transform complex chapters into active-recall flashcards and multiple-choice comprehension quizzes.',
    targetAnchor: 'workspace',
    icon: Layers,
  },
  {
    id: 'source-citations',
    index: '04',
    title: 'SOURCE CITATIONS',
    description: 'Find relevant information with supporting page references.',
    detailText:
      'Trace every synthesized insight directly back to exact page numbers and highlighted passages inside your PDF.',
    targetAnchor: 'library',
    icon: BookOpenCheck,
  },
];

interface PillarColumnProps {
  pillar: IntelligencePillar;
  index: number;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

function PillarColumn({ pillar, index, isSelected, onSelect }: PillarColumnProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 240,
    damping: 24,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 240,
    damping: 24,
  });

  const Icon = pillar.icon;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    mouseX.set((e.clientX - rect.left) / rect.width - 0.5);
    mouseY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.58,
        delay: index * 0.09,
        ease: FOLIC_MOTION.easeEditorial,
      }}
      style={{ perspective: 900 }}
      className="relative flex"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(pillar.id)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -4 }}
        transition={{ duration: 0.18, ease: FOLIC_MOTION.easeEditorial }}
        aria-pressed={isSelected}
        className={`group relative flex w-full flex-col items-start rounded-2xl p-5 sm:p-6 lg:p-7 text-left transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA] ${
          isSelected
            ? 'bg-[#07382E]/85 shadow-[inset_0_1px_0_rgba(232,206,170,0.22),0_18px_34px_-16px_rgba(4,24,18,0.65)]'
            : 'bg-transparent hover:bg-[#07382E]/55'
        }`}
      >
        {/* Dimensional 3D Icon Container */}
        <div
          className="relative mb-6 flex h-14 w-14 items-center justify-center"
          style={{ transform: 'translateZ(18px)' }}
        >
          {/* Recessed deep backplate for 3D depth */}
          <span
            aria-hidden="true"
            className="absolute inset-0 translate-x-[3px] translate-y-[4px] rounded-2xl bg-[#04241D]/85"
          />
          {/* Front elevated emerald surface */}
          <motion.span
            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl border transition-colors duration-200 shadow-[0_12px_22px_-8px_rgba(4,24,18,0.7),inset_0_1px_0_rgba(245,240,230,0.28)] ${
              isSelected
                ? 'border-[#E8CEAA]/55 bg-gradient-to-br from-[#0A624B] to-[#064D3B]'
                : 'border-[#B5C9A5]/30 bg-gradient-to-br from-[#095B46] to-[#07382E] group-hover:border-[#E8CEAA]/45'
            }`}
            whileHover={{ scale: 1.06, rotate: -3 }}
            transition={{ duration: 0.18, ease: FOLIC_MOTION.easeEditorial }}
          >
            <Icon
              className="h-6 w-6 text-[#F5F0E6] transition-transform duration-200 group-hover:scale-105"
              strokeWidth={1.6}
            />
          </motion.span>
        </div>

        {/* Index & Cream Heading */}
        <div className="space-y-2.5" style={{ transform: 'translateZ(12px)' }}>
          <span className="block font-mono text-[11px] tabular-nums tracking-wider text-[#B5C9A5]/75">
            {pillar.index}
          </span>
          <h3 className="font-sans text-xs sm:text-sm font-semibold tracking-[0.14em] text-[#F5F0E6]">
            {pillar.title}
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed text-[#F5F0E6]/78">
            {pillar.description}
          </p>
        </div>

        {/* Subtle interactive affordance */}
        <div
          className="mt-auto pt-5 flex items-center gap-1.5 text-[11px] font-medium text-[#E8CEAA]/85 opacity-80 transition-opacity group-hover:opacity-100"
          style={{ transform: 'translateZ(10px)' }}
        >
          <span>{isSelected ? 'Viewing details' : 'Inspect capability'}</span>
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </motion.button>
    </motion.div>
  );
}

export function IntelligencePanel() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: panelRef,
    offset: ['start end', 'end start'],
  });
  const contourShiftY = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  const selectedPillar = INTELLIGENCE_PILLARS.find((p) => p.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const scrollToTarget = (anchorId: string) => {
    const el = document.getElementById(anchorId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      ref={panelRef}
      id="features"
      aria-label="Core document intelligence capabilities"
      className="relative w-full bg-[#F5F0E6] paper-grain py-12 md:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.68, ease: FOLIC_MOTION.easeEditorial }}
          className="relative overflow-hidden rounded-[26px] sm:rounded-[32px] border border-[#B5C9A5]/22 bg-[#064D3B]/95 text-[#F5F0E6] shadow-[0_30px_70px_-24px_rgba(7,56,46,0.52),0_10px_28px_-12px_rgba(36,39,34,0.22)]"
        >
          {/* Dark translucent emerald layered gradient + subtle organic geometric botanical texture */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#07382E]/90 via-[#064D3B]/80 to-[#07382E]/95"
          />

          <motion.svg
            aria-hidden="true"
            style={{ y: contourShiftY }}
            className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
            preserveAspectRatio="xMidYMid slice"
            viewBox="0 0 1200 420"
            fill="none"
          >
            {/* Organic geometric botanical contour lines */}
            <circle cx="140" cy="60" r="210" stroke="#E8CEAA" strokeWidth="1.2" />
            <circle cx="140" cy="60" r="145" stroke="#B5C9A5" strokeWidth="0.9" />
            <circle cx="1060" cy="360" r="240" stroke="#E8CEAA" strokeWidth="1.2" />
            <circle cx="1060" cy="360" r="165" stroke="#B5C9A5" strokeWidth="0.9" />
            <path
              d="M380 420C440 240 590 120 790 80C735 245 585 375 380 420Z"
              stroke="#B5C9A5"
              strokeWidth="1.1"
            />
            <path
              d="M380 420C510 305 645 190 790 80"
              stroke="#E8CEAA"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />
          </motion.svg>

          {/* Four Equally Spaced Columns (2-col on mobile, 4-col on desktop) */}
          <div className="relative z-10 p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#B5C9A5]/16">
              {INTELLIGENCE_PILLARS.map((pillar, idx) => (
                <div key={pillar.id} className="flex lg:px-3 first:lg:pl-0 last:lg:pr-0">
                  <PillarColumn
                    pillar={pillar}
                    index={idx}
                    isSelected={selectedId === pillar.id}
                    onSelect={handleSelect}
                  />
                </div>
              ))}
            </div>

            {/* Interactive Capability Detail Strip when a column is clicked */}
            {selectedPillar && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: FOLIC_MOTION.easeEditorial }}
                className="mt-4 flex flex-col justify-between gap-4 rounded-2xl border border-[#B5C9A5]/22 bg-[#07382E]/90 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#E8CEAA]">
                    {selectedPillar.index} · {selectedPillar.title}
                  </p>
                  <p className="text-sm text-[#F5F0E6]/88">{selectedPillar.detailText}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollToTarget(selectedPillar.targetAnchor)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#E8CEAA] px-4 py-1.5 text-xs font-semibold text-[#242722] transition-colors hover:bg-[#F5F0E6] whitespace-nowrap cursor-pointer"
                  >
                    <span>Explore Section</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close capability details"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#B5C9A5]/25 text-[#F5F0E6]/80 transition-colors hover:border-[#E8CEAA] hover:text-[#F5F0E6] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
