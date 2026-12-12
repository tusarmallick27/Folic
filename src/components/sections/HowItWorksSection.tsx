import React, { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, FileUp, RotateCcw } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { EditorialKicker } from '../ui/Primitives';
import { WorkflowIllustration3D, WorkflowStepId } from './WorkflowIllustrations3D';

interface WorkflowStepSpec {
  id: WorkflowStepId;
  number: string;
  title: string;
  description: string;
  mechanismDetail: string;
}

const WORKFLOW_STEPS: WorkflowStepSpec[] = [
  {
    id: 'upload',
    number: '01',
    title: 'UPLOAD',
    description: 'Upload your PDF documents.',
    mechanismDetail:
      'Drop single research papers, textbooks, or multi-chapter reports directly from your device.',
  },
  {
    id: 'process',
    number: '02',
    title: 'PROCESS',
    description: 'Extract and prepare document content.',
    mechanismDetail:
      'Pages, headings, tables, and section boundaries are parsed into structured reading segments.',
  },
  {
    id: 'understand',
    number: '03',
    title: 'UNDERSTAND',
    description: 'AI retrieves relevant information and generates contextual answers.',
    mechanismDetail:
      'Semantic retrieval locates exact supporting passages before synthesizing grounded responses.',
  },
  {
    id: 'discover',
    number: '04',
    title: 'DISCOVER',
    description: 'Generate summaries, flashcards, quizzes, and insights.',
    mechanismDetail:
      'Turn any processed document into executive briefs, study decks, and comprehension checks.',
  },
];

interface UploadedPdfInfo {
  name: string;
  sizeLabel: string;
  estimatedPages: number;
}

function estimatePdfPages(buffer: ArrayBuffer): number {
  const bytes = new Uint8Array(buffer);
  const decoder = new TextDecoder('latin1');
  const text = decoder.decode(bytes);
  const matches = text.match(/\/Type\s*\/Page\b/g);
  return matches && matches.length > 0 ? matches.length : 1;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface WorkflowCardProps {
  step: WorkflowStepSpec;
  index: number;
  isSelected: boolean;
  hasRealUpload: boolean;
  onSelect: () => void;
}

function WorkflowCard({
  step,
  index,
  isSelected,
  hasRealUpload,
  onSelect,
}: WorkflowCardProps) {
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
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.62,
        delay: index * 0.12,
        ease: FOLIC_MOTION.easeEditorial,
      }}
      style={{ perspective: 960 }}
      className="relative flex"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ y: -6 }}
        transition={{ duration: 0.2, ease: FOLIC_MOTION.easeEditorial }}
        aria-pressed={isSelected}
        className={`group relative flex w-full flex-col justify-between rounded-[24px] border p-6 text-left transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064D3B] ${
          isSelected
            ? 'border-[#E8CEAA]/65 bg-gradient-to-b from-[#064D3B] to-[#07382E] shadow-[0_28px_60px_-20px_rgba(7,56,46,0.58),inset_0_1px_0_rgba(232,206,170,0.3)]'
            : 'border-[#B5C9A5]/22 bg-gradient-to-b from-[#07382E] to-[#064D3B] shadow-[0_22px_50px_-20px_rgba(7,56,46,0.45),inset_0_1px_0_rgba(181,201,165,0.2)] hover:border-[#E8CEAA]/45'
        }`}
      >
        {/* Top Row: Large Step Number + Beige Accent Rule */}
        <div
          className="flex items-start justify-between gap-4"
          style={{ transform: 'translateZ(14px)' }}
        >
          <motion.span
            key={`${step.number}-${isSelected ? 'active' : 'idle'}`}
            initial={{ opacity: 0.75, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: FOLIC_MOTION.easeEditorial }}
            className={`font-display text-5xl font-semibold leading-none tracking-tight tabular-nums transition-colors duration-200 ${
              isSelected ? 'text-[#E8CEAA]' : 'text-[#E8CEAA]/85 group-hover:text-[#E8CEAA]'
            }`}
          >
            {step.number}
          </motion.span>

          <span className="mt-1 h-[2px] w-10 rounded-full bg-[#B87954]" aria-hidden="true" />
        </div>

        {/* 3D Illustration */}
        <div className="my-4" style={{ transform: 'translateZ(22px)' }}>
          <WorkflowIllustration3D id={step.id} mouseX={mouseX} mouseY={mouseY} />
        </div>

        {/* Cream Typography */}
        <div className="space-y-2" style={{ transform: 'translateZ(14px)' }}>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#B5C9A5]">
            STEP {step.number}
          </p>
          <h3 className="font-display text-2xl font-semibold tracking-tight text-[#F5F0E6]">
            {step.title}
          </h3>
          <p className="text-sm leading-relaxed text-[#F5F0E6]/82">{step.description}</p>
        </div>

        {/* Subtle Footer Line */}
        <div
          className="mt-5 border-t border-[#B5C9A5]/16 pt-4 flex items-center justify-between text-xs font-medium text-[#E8CEAA]"
          style={{ transform: 'translateZ(10px)' }}
        >
          <span>
            {hasRealUpload && step.id === 'upload'
              ? 'PDF loaded'
              : isSelected
                ? 'Inspecting step'
                : 'View step details'}
          </span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1" />
        </div>
      </motion.button>
    </motion.div>
  );
}

export function HowItWorksSection() {
  const [selectedStepIdx, setSelectedStepIdx] = useState<number>(0);
  const [uploadedPdf, setUploadedPdf] = useState<UploadedPdfInfo | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const selectedStep = WORKFLOW_STEPS[selectedStepIdx];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);

    const isPdf =
      file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setUploadError('Please choose a valid .pdf document.');
      return;
    }

    setIsReadingFile(true);
    try {
      const buffer = await file.arrayBuffer();
      const pages = estimatePdfPages(buffer);
      setUploadedPdf({
        name: file.name,
        sizeLabel: formatFileSize(file.size),
        estimatedPages: pages,
      });
      setSelectedStepIdx(1);
    } catch {
      setUploadError('Could not read the selected PDF file.');
    } finally {
      setIsReadingFile(false);
      e.target.value = '';
    }
  };

  const resetUpload = () => {
    setUploadedPdf(null);
    setUploadError(null);
    setSelectedStepIdx(0);
  };

  return (
    <section
      id="how-it-works"
      aria-label="How FOLIC Works four-step workflow"
      className="relative w-full bg-[#F5F0E6] paper-grain py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        {/* Editorial Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.58, ease: FOLIC_MOTION.easeEditorial }}
          className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          <div className="space-y-3">
            <EditorialKicker index="04" label="How FOLIC Works" />
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl lg:text-[2.7rem]">
              From Dense Pages to Clear Mastery
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#242722]/76 md:text-base">
            Four deliberate stages guide every document from raw PDF upload into structured,
            verifiable study knowledge.
          </p>
        </motion.div>

        {/* Connected 4-Card Workflow Grid */}
        <div className="relative">
          {/* Animated Horizontal Connecting Line behind Cards on Desktop */}
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-0 hidden h-24 w-full -translate-y-1/2 lg:block"
            viewBox="0 0 1200 100"
            preserveAspectRatio="none"
            fill="none"
          >
            <motion.path
              d="M 140 50 C 260 20, 330 80, 440 50 C 560 20, 630 80, 760 50 C 880 20, 950 80, 1060 50"
              stroke="#985A40"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="6 6"
              initial={{ pathLength: 0, opacity: 0 }}
              whileInView={{ pathLength: 1, opacity: 1 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 1.25, delay: 0.2, ease: FOLIC_MOTION.easeEditorial }}
            />
          </svg>

          <div className="relative z-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((step, idx) => (
              <WorkflowCard
                key={step.id}
                step={step}
                index={idx}
                isSelected={selectedStepIdx === idx}
                hasRealUpload={Boolean(uploadedPdf)}
                onSelect={() => setSelectedStepIdx(idx)}
              />
            ))}
          </div>
        </div>

        {/* Interactive Step Detail & Honest Local PDF Upload Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55, delay: 0.15, ease: FOLIC_MOTION.easeEditorial }}
          className="mt-8 rounded-2xl border border-[#242722]/12 bg-[#FAF7F1] p-6 shadow-[0_14px_34px_-18px_rgba(7,56,46,0.16)]"
        >
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedStep.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: FOLIC_MOTION.easeEditorial }}
                className="space-y-1.5"
              >
                <div className="flex items-center gap-3 text-xs font-medium text-[#985A40]">
                  <span className="font-mono tabular-nums">STEP {selectedStep.number}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#064D3B]">{selectedStep.title}</span>
                </div>
                <p className="max-w-2xl text-sm leading-relaxed text-[#242722]/82">
                  {selectedStep.mechanismDetail}
                </p>

                {uploadedPdf && (
                  <p className="pt-1 font-mono text-xs text-[#064D3B] tabular-nums">
                    Loaded file: {uploadedPdf.name} · {uploadedPdf.sizeLabel} ·{' '}
                    {uploadedPdf.estimatedPages}{' '}
                    {uploadedPdf.estimatedPages === 1 ? 'page' : 'pages'} detected
                  </p>
                )}

                {uploadError && (
                  <p role="alert" className="pt-1 text-xs font-medium text-[#985A40]">
                    {uploadError}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload PDF document"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isReadingFile}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#064D3B] px-5 py-2.5 text-xs font-semibold text-[#F5F0E6] transition-colors hover:bg-[#07382E] disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <FileUp className="h-4 w-4" />
                <span>
                  {isReadingFile
                    ? 'Inspecting PDF...'
                    : uploadedPdf
                      ? 'Choose Another PDF'
                      : 'Test Step 01 with a PDF'}
                </span>
              </button>

              {uploadedPdf && (
                <button
                  type="button"
                  onClick={resetUpload}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#242722]/20 px-4 py-2 text-xs font-medium text-[#242722] transition-colors hover:border-[#064D3B] hover:text-[#064D3B] whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
