import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import {
  FOLIC_MOTION,
  FOLIC_PALETTE,
  LANDING_SECTION_BLUEPRINT,
} from '../../design/tokens';
import { EditorialKicker, HairlineDivider, SectionContainer } from '../ui/Primitives';

const PALETTE_SWATCHES = [
  { name: 'Forest Green', hex: FOLIC_PALETTE.forestGreen, role: 'Primary Action & Authority' },
  { name: 'Deep Emerald', hex: FOLIC_PALETTE.deepEmerald, role: 'Architectural Dark Chambers' },
  { name: 'Sage Green', hex: FOLIC_PALETTE.sageGreen, role: 'Botanical Mid-tones' },
  { name: 'Light Sage', hex: FOLIC_PALETTE.lightSage, role: 'Subtle Foliage Highlights' },
  { name: 'Earth Brown', hex: FOLIC_PALETTE.earthBrown, role: 'Editorial Kickers & Rules' },
  { name: 'Terracotta', hex: FOLIC_PALETTE.terracotta, role: 'Warm Botanical Accents' },
  { name: 'Warm Beige', hex: FOLIC_PALETTE.warmBeige, role: 'Layered Paper Surfaces' },
  { name: 'Cream', hex: FOLIC_PALETTE.cream, role: 'Dominant Parchment Canvas' },
  { name: 'Charcoal', hex: FOLIC_PALETTE.charcoal, role: 'Primary Ink & Legibility' },
];

export function ArchitectureBlueprint() {
  const [expandedId, setExpandedId] = useState<string>('capabilities');

  const toggleSection = (id: string) => {
    setExpandedId((prev) => (prev === id ? '' : id));
  };

  return (
    <>
      {/* Visual System & Color Foundation Strip */}
      <SectionContainer surface="beige" className="border-y border-[#242722]/10 py-14 md:py-16">
        <div className="flex flex-col gap-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2">
              <EditorialKicker label="Visual Design System" />
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#242722] md:text-3xl">
                Botanical Paper &amp; Ink Palette
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#242722]/75">
              Grounded parchment tones paired with deep forest greens and warm terracotta rules for
              calm, high-contrast reading.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-9">
            {PALETTE_SWATCHES.map((swatch) => (
              <div
                key={swatch.hex}
                className="flex flex-col overflow-hidden rounded-xl border border-[#242722]/12 bg-[#FAF7F1]"
              >
                <div
                  className="h-14 w-full border-b border-[#242722]/8"
                  style={{ backgroundColor: swatch.hex }}
                />
                <div className="p-2.5">
                  <p className="truncate text-xs font-semibold text-[#242722]">{swatch.name}</p>
                  <p className="mt-0.5 font-mono text-[11px] tabular-nums text-[#242722]/60">
                    {swatch.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </SectionContainer>

      {/* Modular Landing Page Section Anchors */}
      <SectionContainer id="capabilities" surface="cream" className="py-16 md:py-24">
        <div className="space-y-10">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-2.5">
              <EditorialKicker index="02" label="Landing Page Architecture" />
              <h2 className="font-display text-3xl font-semibold tracking-tight text-[#242722] md:text-4xl">
                Modular Section Blueprint
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#242722]/75">
              Each section slot below is anchored and ready to be composed sequentially without
              disturbing existing foundation layers.
            </p>
          </div>

          <HairlineDivider />

          <div className="divide-y divide-[#242722]/12">
            {LANDING_SECTION_BLUEPRINT.map((section) => {
              const isExpanded = expandedId === section.id;
              const anchorId =
                section.id === 'workspace' || section.id === 'library' ? section.id : undefined;

              return (
                <motion.article
                  key={section.id}
                  id={anchorId}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, ease: FOLIC_MOTION.easeEditorial }}
                  className="py-6 scroll-mt-24"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(section.id)}
                    aria-expanded={isExpanded}
                    className="flex w-full items-start justify-between gap-6 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#064D3B]"
                  >
                    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:gap-6">
                      <span className="font-mono text-sm tabular-nums text-[#985A40]">
                        {section.index}.
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-semibold text-[#242722] transition-colors group-hover:text-[#064D3B] md:text-2xl">
                          {section.title}
                        </h3>
                        <p className="mt-1 text-sm text-[#242722]/72">{section.subtitle}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0 pt-1">
                      <span className="hidden text-xs font-medium text-[#064D3B] sm:inline">
                        {section.status === 'active' ? 'Foundation Active' : 'Architecture Ready'}
                      </span>
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#242722]/15 text-[#242722] transition-colors group-hover:border-[#064D3B] group-hover:text-[#064D3B]">
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </span>
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="mt-5 pl-0 sm:pl-12">
                      <div className="rounded-xl border border-[#242722]/10 bg-[#FAF7F1] p-5">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-[#242722]/75">
                          <span className="font-semibold text-[#985A40]">Planned Modules:</span>
                          {section.features.map((feat, idx) => (
                            <React.Fragment key={feat}>
                              <span className="font-medium text-[#242722]">{feat}</span>
                              {idx < section.features.length - 1 && (
                                <span aria-hidden="true" className="text-[#242722]/35">
                                  ·
                                </span>
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </motion.article>
              );
            })}
          </div>
        </div>
      </SectionContainer>
    </>
  );
}
