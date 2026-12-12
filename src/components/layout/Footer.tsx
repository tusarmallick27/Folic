import React from 'react';
import { FolicLogo } from '../brand/FolicLogo';
import { HairlineDivider, SectionContainer } from '../ui/Primitives';

const FOOTER_LINKS = [
  { label: 'Overview', href: '#hero' },
  { label: 'Capabilities', href: '#capabilities' },
  { label: 'Workspace', href: '#workspace' },
  { label: 'Library', href: '#library' },
];

export function Footer() {
  const scrollToTarget = (href: string) => {
    const target = document.getElementById(href.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <footer className="w-full">
      <SectionContainer surface="emerald" className="py-14">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2.5">
            <FolicLogo variant="light" size="md" />
            <p className="text-sm text-[#E8CEAA]/85">
              Knowledge, Beautifully Understood. Understand More. Read Less. Think Smarter.
            </p>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
            {FOOTER_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget(link.href);
                }}
                className="text-sm font-medium text-[#F5F0E6]/80 transition-colors hover:text-[#E8CEAA] whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="my-8">
          <HairlineDivider dark />
        </div>

        <div className="flex flex-col justify-between gap-4 text-xs text-[#B5C9A5]/75 sm:flex-row sm:items-center">
          <span>© 2026 FOLIC Document Intelligence. All rights reserved.</span>
          <span>Botanical Paper Architecture · Ready for Section Expansion</span>
        </div>
      </SectionContainer>
    </footer>
  );
}
