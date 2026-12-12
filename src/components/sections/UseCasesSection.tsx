import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { EditorialKicker } from '../ui/Primitives';
import { AudienceId, AudienceIllustration3D } from './AudienceIllustrations3D';

interface AudienceCardSpec {
  id: AudienceId;
  index: string;
  title: string;
  description: string;
  highlight: string;
  bgClass: string;
  borderClass: string;
  textColorClass: string;
  mutedColorClass: string;
  indexColorClass: string;
  shadowClass: string;
}

const AUDIENCE_CARDS: AudienceCardSpec[] = [
  {
    id: 'students',
    index: '01',
    title: 'STUDENTS',
    description: 'Understand textbooks, lecture notes, and academic documents.',
    highlight: 'Chapter briefs · Flashcards · Practice quizzes',
    bgClass: 'bg-[#8CA98A]',
    borderClass: 'border-[#07382E]/15',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/82',
    indexColorClass: 'text-[#07382E]',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(7,56,46,0.3),inset_0_1px_0_rgba(255,255,255,0.36)]',
  },
  {
    id: 'researchers',
    index: '02',
    title: 'RESEARCHERS',
    description: 'Analyze research papers and extract important findings.',
    highlight: 'Page citations · Methodology synthesis · Key concepts',
    bgClass: 'bg-[#B87954]',
    borderClass: 'border-[#242722]/15',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/85',
    indexColorClass: 'text-[#242722]/75',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(152,90,64,0.36),inset_0_1px_0_rgba(245,240,230,0.3)]',
  },
  {
    id: 'professionals',
    index: '03',
    title: 'PROFESSIONALS',
    description: 'Understand business reports and complex documents.',
    highlight: 'Executive overviews · Clause lookup · Fast Q&A',
    bgClass: 'bg-[#064D3B]',
    borderClass: 'border-[#B5C9A5]/22',
    textColorClass: 'text-[#F5F0E6]',
    mutedColorClass: 'text-[#F5F0E6]/84',
    indexColorClass: 'text-[#E8CEAA]',
    shadowClass:
      'shadow-[0_24px_48px_-18px_rgba(7,56,46,0.52),inset_0_1px_0_rgba(181,201,165,0.22)]',
  },
  {
    id: 'educators',
    index: '04',
    title: 'EDUCATORS',
    description: 'Create quizzes, summaries, and learning materials.',
    highlight: 'Assessment decks · Plain-language guides · Readings',
    bgClass: 'bg-[#E8CEAA]',
    borderClass: 'border-[#242722]/12',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/82',
    indexColorClass: 'text-[#985A40]',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(152,90,64,0.24),inset_0_1px_0_rgba(255,255,255,0.55)]',
  },
];

function AudienceCard({
  card,
  index,
  onTryInWorkspace,
}: {
  card: AudienceCardSpec;
  index: number;
  onTryInWorkspace: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [5, -5]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), {
    stiffness: 240,
    damping: 22,
  });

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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.6,
        delay: index * 0.09,
        ease: FOLIC_MOTION.easeEditorial,
      }}
      style={{ perspective: 960 }}
      className="flex"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onTryInWorkspace}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.2, ease: FOLIC_MOTION.easeEditorial }}
        className={`group relative flex w-full flex-col justify-between rounded-[24px] border p-6 text-left transition-shadow duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064D3B] ${card.bgClass} ${card.borderClass} ${card.shadowClass} hover:shadow-[0_30px_60px_-20px_rgba(7,56,46,0.4)]`}
      >
        <div
          className="mb-4 flex w-full items-center justify-center rounded-2xl bg-black/[0.04] py-2"
          style={{ transform: 'translateZ(20px)' }}
        >
          <AudienceIllustration3D id={card.id} mouseX={mouseX} mouseY={mouseY} />
        </div>

        <div className="space-y-2.5" style={{ transform: 'translateZ(14px)' }}>
          <span className={`font-mono text-xs font-semibold tabular-nums ${card.indexColorClass}`}>
            {card.index}.
          </span>
          <h3 className={`font-display text-xl font-semibold tracking-tight ${card.textColorClass}`}>
            {card.title}
          </h3>
          <p className={`text-sm leading-relaxed ${card.mutedColorClass}`}>{card.description}</p>
        </div>

        <div
          className={`mt-6 flex items-center justify-between gap-2 border-t border-current/12 pt-4 text-xs font-medium ${card.textColorClass}`}
          style={{ transform: 'translateZ(12px)' }}
        >
          <span className="truncate opacity-80">{card.highlight}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </motion.button>
    </motion.div>
  );
}

export function UseCasesSection() {
  const scrollToWorkspace = () => {
    const el = document.getElementById('workspace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="use-cases"
      aria-label="FOLIC For Everyone"
      className="relative w-full bg-[#F5F0E6] paper-grain py-16 md:py-24 scroll-mt-20"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="space-y-3">
            <EditorialKicker index="06" label="FOLIC For Everyone" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl lg:text-[2.7rem]">
              Crafted for Every Kind of Reader
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#242722]/76 md:text-base">
            Whether preparing for exams, synthesizing peer-reviewed studies, reviewing executive
            briefs, or designing coursework, FOLIC adapts to how you read.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCE_CARDS.map((card, idx) => (
            <AudienceCard
              key={card.id}
              card={card}
              index={idx}
              onTryInWorkspace={scrollToWorkspace}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
