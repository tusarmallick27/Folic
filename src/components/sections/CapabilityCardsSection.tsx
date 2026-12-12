import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { ArrowRight, Check, RotateCw, X } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { EditorialKicker } from '../ui/Primitives';
import { CapabilityCardId, CapabilityIllustration3D } from './CapabilityIllustrations3D';

interface CapabilityCardData {
  id: CapabilityCardId;
  index: string;
  title: string;
  description: string;
  bgClass: string;
  borderClass: string;
  textColorClass: string;
  mutedColorClass: string;
  indexColorClass: string;
  shadowClass: string;
  targetSectionId: string;
  previewHeadline: string;
  previewSummary: string;
}

const CAPABILITY_CARDS: CapabilityCardData[] = [
  {
    id: 'smart-pdf-chat',
    index: '01',
    title: 'SMART PDF CHAT',
    description:
      'Converse naturally with complex reports and receive grounded, citation-backed answers in seconds.',
    bgClass: 'bg-[#8CA98A]',
    borderClass: 'border-[#07382E]/15',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/82',
    indexColorClass: 'text-[#07382E]',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(7,56,46,0.3),inset_0_1px_0_rgba(255,255,255,0.35)]',
    targetSectionId: 'workspace',
    previewHeadline: 'Interactive Document Dialogue',
    previewSummary:
      'Ask targeted questions across any section and verify every answer against exact page passages.',
  },
  {
    id: 'ai-summarizer',
    index: '02',
    title: 'AI SUMMARIZER',
    description:
      'Distill lengthy monographs and dense papers into crisp executive briefs and chapter outlines.',
    bgClass: 'bg-[#B87954]',
    borderClass: 'border-[#242722]/15',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/85',
    indexColorClass: 'text-[#242722]/75',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(152,90,64,0.36),inset_0_1px_0_rgba(245,240,230,0.28)]',
    targetSectionId: 'capabilities',
    previewHeadline: 'Structured Executive & Chapter Summaries',
    previewSummary:
      'Switch effortlessly between a 2-minute overview and granular chapter-by-chapter breakdowns.',
  },
  {
    id: 'flashcard-studio',
    index: '03',
    title: 'FLASHCARD STUDIO',
    description:
      'Generate active-recall study decks directly from key definitions, arguments, and formulas.',
    bgClass: 'bg-[#985A40]',
    borderClass: 'border-[#E8CEAA]/20',
    textColorClass: 'text-[#F5F0E6]',
    mutedColorClass: 'text-[#F5F0E6]/85',
    indexColorClass: 'text-[#E8CEAA]',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(92,54,38,0.44),inset_0_1px_0_rgba(232,206,170,0.22)]',
    targetSectionId: 'workspace',
    previewHeadline: 'Active Recall Deck Builder',
    previewSummary:
      'Convert complex chapters into tactile front-and-back flashcards linked to source pages.',
  },
  {
    id: 'quiz-generator',
    index: '04',
    title: 'QUIZ GENERATOR',
    description:
      'Test reading comprehension with adaptive multiple-choice quizzes and clear explanations.',
    bgClass: 'bg-[#064D3B]',
    borderClass: 'border-[#B5C9A5]/22',
    textColorClass: 'text-[#F5F0E6]',
    mutedColorClass: 'text-[#F5F0E6]/84',
    indexColorClass: 'text-[#B5C9A5]',
    shadowClass:
      'shadow-[0_24px_48px_-18px_rgba(7,56,46,0.52),inset_0_1px_0_rgba(181,201,165,0.22)]',
    targetSectionId: 'workspace',
    previewHeadline: 'Automated Comprehension Checks',
    previewSummary:
      'Assess retention with instant explanations referencing the exact paragraph in your PDF.',
  },
  {
    id: 'multilingual-ai',
    index: '05',
    title: 'MULTILINGUAL AI',
    description:
      'Understand foreign research and translate nuanced explanations across global languages.',
    bgClass: 'bg-[#5B3626]',
    borderClass: 'border-[#E8CEAA]/18',
    textColorClass: 'text-[#F5F0E6]',
    mutedColorClass: 'text-[#F5F0E6]/84',
    indexColorClass: 'text-[#E8CEAA]',
    shadowClass:
      'shadow-[0_24px_48px_-18px_rgba(45,25,17,0.52),inset_0_1px_0_rgba(232,206,170,0.18)]',
    targetSectionId: 'capabilities',
    previewHeadline: 'Cross-Language Document Intelligence',
    previewSummary:
      'Read documents in one language while asking questions and generating notes in another.',
  },
  {
    id: 'knowledge-extractor',
    index: '06',
    title: 'KNOWLEDGE EXTRACTOR',
    description:
      'Surface core concepts, frameworks, and key terminology mapped neatly to page numbers.',
    bgClass: 'bg-[#E8CEAA]',
    borderClass: 'border-[#242722]/12',
    textColorClass: 'text-[#242722]',
    mutedColorClass: 'text-[#242722]/80',
    indexColorClass: 'text-[#985A40]',
    shadowClass:
      'shadow-[0_22px_45px_-18px_rgba(152,90,64,0.24),inset_0_1px_0_rgba(255,255,255,0.55)]',
    targetSectionId: 'library',
    previewHeadline: 'Concept & Terminology Mapping',
    previewSummary:
      'Extract structured entities, definitions, and relationships across single or multiple PDFs.',
  },
];

interface CapabilityCardItemProps {
  card: CapabilityCardData;
  index: number;
  onSelect: (card: CapabilityCardData) => void;
}

function CapabilityCardItem({ card, index, onSelect }: CapabilityCardItemProps) {
  const cardRef = useRef<HTMLButtonElement | null>(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [6, -6]), {
    stiffness: 240,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-6, 6]), {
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
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.58,
        delay: (index % 3) * 0.08 + Math.floor(index / 3) * 0.1,
        ease: FOLIC_MOTION.easeEditorial,
      }}
      style={{ perspective: 1000 }}
      className="flex"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={() => onSelect(card)}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.2, ease: FOLIC_MOTION.easeEditorial }}
        className={`group relative flex w-full flex-col justify-between rounded-[24px] border p-6 sm:p-7 text-left transition-shadow duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#064D3B] ${card.bgClass} ${card.borderClass} ${card.shadowClass} hover:shadow-[0_30px_60px_-20px_rgba(7,56,46,0.42)]`}
      >
        {/* 3D Illustration Stage */}
        <div
          className="mb-4 flex w-full items-center justify-center rounded-2xl bg-black/[0.04] py-2"
          style={{ transform: 'translateZ(20px)' }}
        >
          <CapabilityIllustration3D id={card.id} mouseX={mouseX} mouseY={mouseY} />
        </div>

        {/* Copy Block */}
        <div className="space-y-2.5" style={{ transform: 'translateZ(14px)' }}>
          <div className="flex items-center justify-between gap-3">
            <span className={`font-mono text-xs font-medium tabular-nums ${card.indexColorClass}`}>
              CARD {card.index}
            </span>
          </div>

          <h3
            className={`font-display text-xl font-semibold tracking-tight ${card.textColorClass}`}
          >
            {card.title}
          </h3>

          <p className={`text-sm leading-relaxed ${card.mutedColorClass}`}>{card.description}</p>
        </div>

        {/* Interactive Footer Link */}
        <div
          className={`mt-6 flex items-center gap-2 text-xs font-semibold tracking-wide ${card.textColorClass}`}
          style={{ transform: 'translateZ(12px)' }}
        >
          <span>Open {card.title.toLowerCase()}</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
        </div>
      </motion.button>
    </motion.div>
  );
}

function InteractiveFeaturePreview({
  card,
  onClose,
  onJumpToSection,
}: {
  card: CapabilityCardData;
  onClose: () => void;
  onJumpToSection: (sectionId: string) => void;
}) {
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [selectedQuizIdx, setSelectedQuizIdx] = useState<number | null>(null);
  const [lang, setLang] = useState<'EN' | 'ES' | 'FR'>('EN');

  const langSamples: Record<'EN' | 'ES' | 'FR', string> = {
    EN: 'Photosynthetic efficiency rises 18% under diffused canopy illumination (Page 14).',
    ES: 'La eficiencia fotosintética aumenta un 18% bajo iluminación difusa del dosel (Página 14).',
    FR: 'L’efficacité photosynthétique augmente de 18 % sous une lumière diffuse de canopée (Page 14).',
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="capability-modal-title"
    >
      <div
        className="absolute inset-0 bg-[#07382E]/75"
        onClick={onClose}
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.24, ease: FOLIC_MOTION.easeEditorial }}
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#242722]/15 bg-[#F5F0E6] text-[#242722] shadow-[0_30px_70px_-18px_rgba(7,56,46,0.55)]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#242722]/10 bg-[#07382E] px-6 py-5 text-[#F5F0E6]">
          <div className="space-y-1">
            <span className="font-mono text-xs tabular-nums text-[#E8CEAA]">
              {card.index} · {card.title}
            </span>
            <h3 id="capability-modal-title" className="font-display text-2xl font-semibold">
              {card.previewHeadline}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close feature preview"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#F5F0E6]/75 transition-colors hover:bg-[#064D3B] hover:text-[#F5F0E6] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <p className="text-sm leading-relaxed text-[#242722]/80">{card.previewSummary}</p>

          {/* Contextual Interactive Demo per Card */}
          {card.id === 'flashcard-studio' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setFlashcardFlipped((prev) => !prev)}
                className="w-full rounded-xl border border-[#242722]/15 bg-[#FAF7F1] p-5 text-left transition-colors hover:border-[#064D3B] cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs font-medium text-[#985A40]">
                  <span>{flashcardFlipped ? 'BACK · DEFINITION' : 'FRONT · CONCEPT'}</span>
                  <span className="inline-flex items-center gap-1 text-[#064D3B]">
                    <RotateCw className="h-3.5 w-3.5" />
                    Flip card
                  </span>
                </div>
                <p className="mt-2 font-display text-lg font-medium text-[#242722]">
                  {flashcardFlipped
                    ? 'Citation-grounded synthesis anchors every claim to a verifiable page offset inside the uploaded PDF.'
                    : 'What distinguishes FOLIC’s synthesis from generic summarization?'}
                </p>
              </button>
            </div>
          )}

          {card.id === 'quiz-generator' && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-[#064D3B]">
                Sample Question · Page 14 Citation
              </p>
              <p className="text-sm font-medium text-[#242722]">
                Which study tool directly verifies comprehension with source explanations?
              </p>
              {[
                'Unlinked keyword cloud',
                'Adaptive multiple-choice quizzes with page citations',
                'Raw unformatted text dump',
              ].map((opt, i) => {
                const selected = selectedQuizIdx === i;
                const isCorrect = i === 1;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelectedQuizIdx(i)}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-2.5 text-left text-xs font-medium transition-colors cursor-pointer ${
                      selected
                        ? isCorrect
                          ? 'border-[#064D3B] bg-[#064D3B] text-[#F5F0E6]'
                          : 'border-[#985A40] bg-[#985A40]/15 text-[#242722]'
                        : 'border-[#242722]/15 bg-[#FAF7F1] text-[#242722] hover:border-[#064D3B]'
                    }`}
                  >
                    <span>{opt}</span>
                    {selected && isCorrect && <Check className="h-4 w-4 text-[#E8CEAA]" />}
                  </button>
                );
              })}
            </div>
          )}

          {card.id === 'multilingual-ai' && (
            <div className="space-y-3">
              <div className="flex items-center gap-1 rounded-lg bg-[#E8CEAA]/45 p-1 w-fit">
                {(['EN', 'ES', 'FR'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLang(code)}
                    className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      lang === code
                        ? 'bg-[#07382E] text-[#F5F0E6]'
                        : 'text-[#242722]/75 hover:text-[#242722]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-[#242722]/12 bg-[#FAF7F1] p-4 text-sm text-[#242722]">
                {langSamples[lang]}
              </div>
            </div>
          )}

          {card.id !== 'flashcard-studio' &&
            card.id !== 'quiz-generator' &&
            card.id !== 'multilingual-ai' && (
              <div className="rounded-xl border border-[#242722]/12 bg-[#FAF7F1] p-4 text-xs leading-relaxed text-[#242722]/80">
                <span className="font-semibold text-[#064D3B]">Active Module Preview: </span>
                {card.description}
              </div>
            )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-full border border-[#242722]/20 px-4 py-2 text-xs font-medium text-[#242722] hover:border-[#064D3B] cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToSection(card.targetSectionId);
              }}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#064D3B] px-5 py-2 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] cursor-pointer"
            >
              <span>Go to Section</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function CapabilityCardsSection() {
  const [activeCard, setActiveCard] = useState<CapabilityCardData | null>(null);

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="capability-cards"
      aria-label="Six AI document intelligence capability cards"
      className="relative w-full bg-[#F5F0E6] paper-grain py-14 md:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="space-y-3">
            <EditorialKicker index="03" label="Core AI Suite" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl lg:text-[2.65rem]">
              Six Instruments for Deep Reading
            </h2>
          </div>

          <p className="max-w-md text-sm leading-relaxed text-[#242722]/76 md:text-base">
            Each capability works seamlessly on your uploaded PDFs—combining grounded synthesis,
            active study tools, and multilingual clarity.
          </p>
        </motion.div>

        {/* 3 Columns × 2 Rows Botanical Card Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
          {CAPABILITY_CARDS.map((card, idx) => (
            <CapabilityCardItem
              key={card.id}
              card={card}
              index={idx}
              onSelect={(selected) => setActiveCard(selected)}
            />
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeCard && (
          <InteractiveFeaturePreview
            card={activeCard}
            onClose={() => setActiveCard(null)}
            onJumpToSection={jumpToSection}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
