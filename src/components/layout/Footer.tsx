import React, { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { FolicLogo } from '../brand/FolicLogo';
import { FooterModalKind, FooterModals } from './FooterModals';
import { useAuth } from '../../context/AuthContext';

interface FooterLinkItem {
  label: string;
  href?: string;
  targetId?: string;
  modal?: Exclude<FooterModalKind, null>;
}

const PRODUCT_LINKS: FooterLinkItem[] = [
  { label: 'Document Chat', href: '#workspace', targetId: 'workspace' },
  { label: 'Smart Summarizer', href: '#features', targetId: 'features' },
  { label: 'Flashcard Generator', href: '#capability-cards', targetId: 'capability-cards' },
  { label: 'Quiz Generator', href: '#capability-cards', targetId: 'capability-cards' },
  { label: 'Document Library', href: '#workspace', targetId: 'workspace' },
];

const RESOURCE_LINKS: FooterLinkItem[] = [
  { label: 'How It Works', href: '#how-it-works', targetId: 'how-it-works' },
  { label: 'Help Center', modal: 'help-center' },
  { label: 'Documentation', modal: 'documentation' },
];

const COMPANY_LINKS: FooterLinkItem[] = [
  { label: 'About', href: '#why-folic', targetId: 'why-folic' },
  { label: 'Contact', modal: 'contact' },
  { label: 'Privacy Policy', modal: 'privacy' },
  { label: 'Terms and Conditions', modal: 'terms' },
];

function MinimalBotanicalDocumentIllustration() {
  return (
    <svg
      viewBox="0 0 184 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="h-24 w-44 text-[#B5C9A5]"
    >
      {/* Back angled sheet */}
      <rect
        x="14"
        y="16"
        width="54"
        height="68"
        rx="8"
        transform="rotate(-8 14 16)"
        stroke="#8CA98A"
        strokeOpacity="0.45"
        strokeWidth="1.25"
        fill="#064D3B"
        fillOpacity="0.5"
      />

      {/* Primary paper sheet with folded corner */}
      <path
        d="M34 12H78L92 26V78C92 81.3137 89.3137 84 86 84H34C30.6863 84 28 81.3137 28 78V18C28 14.6863 30.6863 12 34 12Z"
        fill="#064D3B"
        stroke="#B5C9A5"
        strokeOpacity="0.7"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M78 12V22C78 24.2091 79.7909 26 82 26H92"
        stroke="#E8CEAA"
        strokeOpacity="0.75"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />

      {/* Subtle text lines inside sheet */}
      <path
        d="M40 31H64M40 41H76M40 50H70M40 59H60"
        stroke="#F5F0E6"
        strokeOpacity="0.45"
        strokeWidth="1.35"
        strokeLinecap="round"
      />

      {/* Rising botanical leaf silhouette */}
      <path
        d="M84 74C84 44 108 22 142 18C138 50 116 70 84 74Z"
        fill="#8CA98A"
        fillOpacity="0.16"
        stroke="#8CA98A"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
      <path
        d="M78 80C98 60 116 42 136 24"
        stroke="#E8CEAA"
        strokeOpacity="0.85"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Delicate lateral veins */}
      <path
        d="M104 56L101 44M116 44L114 34M104 56L117 55M116 44L127 43"
        stroke="#B5C9A5"
        strokeOpacity="0.55"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Footer() {
  const { currentRoute, navigateToRoute } = useAuth();
  const [activeModal, setActiveModal] = useState<FooterModalKind>(null);
  const currentYear = new Date().getFullYear();

  const scrollToTarget = (targetId: string) => {
    if (currentRoute !== '/') {
      navigateToRoute('/');
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderColumn = (heading: string, items: FooterLinkItem[]) => (
    <div className="space-y-4">
      <h3 className="font-mono text-xs font-medium tracking-[0.16em] text-[#B5C9A5]">
        {heading}
      </h3>
      <ul className="space-y-2.5">
        {items.map((item) => (
          <li key={item.label}>
            {item.modal ? (
              <button
                type="button"
                onClick={() => setActiveModal(item.modal ?? null)}
                className="inline-flex min-h-[36px] items-center text-left text-sm text-[#F5F0E6]/82 transition-colors duration-150 hover:text-[#E8CEAA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                {item.label}
              </button>
            ) : (
              <a
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  if (item.targetId) {
                    scrollToTarget(item.targetId);
                  }
                }}
                className="inline-flex min-h-[36px] items-center text-sm text-[#F5F0E6]/82 transition-colors duration-150 hover:text-[#E8CEAA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                {item.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <>
      <footer
        id="footer"
        className="relative w-full overflow-hidden border-t border-[#8CA98A]/25 bg-[#07382E] text-[#F5F0E6]"
      >
        {/* Subtle ambient emerald depth & quiet botanical contour */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_18%,rgba(140,169,138,0.12),transparent_42%),radial-gradient(circle_at_88%_82%,rgba(6,77,59,0.55),transparent_50%)]"
        />

        <div className="relative mx-auto max-w-[1280px] px-6 py-16 md:px-10 md:py-20">
          {/* Responsive 4-Column Editorial Layout */}
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr] lg:gap-10">
            {/* Brand Column + Minimal Botanical Document Illustration */}
            <div className="space-y-5 sm:col-span-2 lg:col-span-1">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  if (currentRoute !== '/') {
                    navigateToRoute('/');
                  }
                  scrollToTop();
                }}
                aria-label="FOLIC — Return to homepage"
                className="inline-flex rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                <FolicLogo variant="light" size="md" animated={false} />
              </a>

              <div className="space-y-2">
                <p className="font-display text-lg font-medium tracking-tight text-[#E8CEAA]">
                  Knowledge, Beautifully Understood.
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-[#F5F0E6]/72">
                  Understand More. Read Less. Think Smarter.
                </p>
              </div>

              <div className="pt-1">
                <MinimalBotanicalDocumentIllustration />
              </div>
            </div>

            {renderColumn('PRODUCT', PRODUCT_LINKS)}
            {renderColumn('RESOURCES', RESOURCE_LINKS)}
            {renderColumn('COMPANY', COMPANY_LINKS)}
          </div>

          {/* Sage-green divider */}
          <div className="my-10 h-px w-full bg-[#8CA98A]/28" aria-hidden="true" />

          {/* Bottom Legal & Back-to-Top Row */}
          <div className="flex flex-col justify-between gap-4 text-xs text-[#B5C9A5]/85 sm:flex-row sm:items-center">
            <p className="tabular-nums">
              © {currentYear} FOLIC. All rights reserved.
            </p>

            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="text-xs text-[#B5C9A5]/85 transition-colors hover:text-[#E8CEAA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                Privacy Policy
              </button>
              <span aria-hidden="true" className="text-[#8CA98A]/45">
                ·
              </span>
              <button
                type="button"
                onClick={() => setActiveModal('terms')}
                className="text-xs text-[#B5C9A5]/85 transition-colors hover:text-[#E8CEAA] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                Terms and Conditions
              </button>
              <span aria-hidden="true" className="text-[#8CA98A]/45">
                ·
              </span>
              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E8CEAA] transition-colors hover:text-[#F5F0E6] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E8CEAA]"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      <FooterModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        onNavigateSection={scrollToTarget}
      />
    </>
  );
}
