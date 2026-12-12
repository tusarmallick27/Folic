import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDown, Compass, FileText, Leaf } from 'lucide-react';
import { BotanicalPaperCanvas, SceneFocusMode } from '../three/BotanicalPaperCanvas';
import { EditorialButton, EditorialKicker, SectionContainer } from '../ui/Primitives';
import { FOLIC_MOTION } from '../../design/tokens';

const FOCUS_OPTIONS: Array<{
  id: SceneFocusMode;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'overview', label: 'Overview', icon: Compass },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'botanical', label: 'Botanical', icon: Leaf },
];

export function HeroFoundation() {
  const [focusMode, setFocusMode] = useState<SceneFocusMode>('overview');

  const handleScrollToArchitecture = () => {
    const el = document.getElementById('capabilities');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <SectionContainer id="hero" surface="cream" className="py-12 md:py-20">
      <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Left Editorial Column */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: FOLIC_MOTION.easeEditorial }}
          className="flex flex-col justify-between lg:col-span-6 py-2"
        >
          <div className="space-y-6">
            <EditorialKicker index="01" label="Botanical Document Intelligence" />

            <h1 className="font-display text-[clamp(2.5rem,4.3vw,3.9rem)] font-semibold leading-[1.06] tracking-tight text-[#242722]">
              Knowledge, Beautifully Understood.
            </h1>

            <p className="font-display text-lg italic text-[#064D3B] md:text-xl">
              Understand More. Read Less. Think Smarter.
            </p>

            <p className="max-w-[54ch] text-base leading-relaxed text-[#242722]/78">
              FOLIC transforms dense PDFs, research monographs, and technical reports into calm,
              structured understanding—combining instant chapter synthesis, grounded citations,
              and active study tools inside an organic editorial workspace.
            </p>
          </div>

          <div className="mt-10 space-y-8">
            <div className="flex flex-wrap items-center gap-4">
              <EditorialButton variant="primary" size="lg" onClick={handleScrollToArchitecture}>
                <span>Explore Architecture</span>
                <ArrowDown className="h-4 w-4" />
              </EditorialButton>

              <EditorialButton
                variant="outline"
                size="lg"
                onClick={() =>
                  setFocusMode((prev) =>
                    prev === 'overview'
                      ? 'documents'
                      : prev === 'documents'
                        ? 'botanical'
                        : 'overview'
                  )
                }
              >
                Shift 3D Perspective
              </EditorialButton>
            </div>

            <div className="border-t border-[#242722]/12 pt-6">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#242722]/65">
                <span className="font-medium text-[#064D3B]">12 Core Capabilities</span>
                <span aria-hidden="true">·</span>
                <span>Grounded PDF Citations</span>
                <span aria-hidden="true">·</span>
                <span>Multilingual Synthesis</span>
                <span aria-hidden="true">·</span>
                <span>Quizzes &amp; Flashcards</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right 3D Botanical Document Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.1, ease: FOLIC_MOTION.easeEditorial }}
          className="relative flex flex-col overflow-hidden rounded-2xl border border-[#07382E]/20 bg-[#07382E] shadow-[0_28px_70px_-24px_rgba(7,56,46,0.38)] lg:col-span-6 min-h-[420px] lg:min-h-[540px]"
        >
          {/* Isolated WebGL mount container (zero backdrop-blur over WebGL) */}
          <div className="relative flex-1 min-h-[360px]">
            <BotanicalPaperCanvas focusMode={focusMode} />
          </div>

          {/* Solid Bottom Dock for 3D Stage Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#B5C9A5]/15 bg-[#064D3B] px-5 py-3.5 text-[#F5F0E6]">
            <div className="flex items-center gap-2 text-xs text-[#E8CEAA]">
              <span className="font-medium text-[#F5F0E6]">Interactive 3D Stage</span>
              <span aria-hidden="true">·</span>
              <span>Move cursor for parallax</span>
            </div>

            <div
              role="group"
              aria-label="3D camera focus"
              className="flex items-center gap-1 rounded-lg bg-[#07382E] p-1"
            >
              {FOCUS_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = focusMode === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFocusMode(option.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#E8CEAA] text-[#242722]'
                        : 'text-[#F5F0E6]/78 hover:text-[#F5F0E6]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </SectionContainer>
  );
}
