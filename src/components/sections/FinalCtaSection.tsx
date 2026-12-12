import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { ArrowRight, Compass } from 'lucide-react';
import { FOLIC_MOTION } from '../../design/tokens';
import { AuthSession, NavAuthModal } from '../layout/NavAuthModal';

export function FinalCtaSection() {
  const [authOpen, setAuthOpen] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const smoothX = useSpring(mouseX, { stiffness: 140, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 140, damping: 22 });

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const scrollDocShift = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const scrollLeafShift = useTransform(scrollYProgress, [0, 1], [-14, 14]);

  const leftDocX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const leftDocY = useTransform(smoothY, [-0.5, 0.5], [-10, 10]);
  const rightDocX = useTransform(smoothX, [-0.5, 0.5], [16, -16]);
  const rightDocY = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const leafShiftX = useTransform(smoothX, [-0.5, 0.5], [-20, 20]);
  const leafShiftY = useTransform(smoothY, [-0.5, 0.5], [-14, 14]);

  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || prefersReducedMotion) return;
    const el = stageRef.current;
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

  const scrollToSection = (ids: string[]) => {
    for (const id of ids) {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
  };

  const handleStartExploring = () => {
    if (session) {
      scrollToSection(['workspace']);
    } else {
      setAuthOpen(true);
    }
  };

  return (
    <>
      <section
        ref={stageRef}
        id="final-cta"
        aria-label="Start exploring FOLIC"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative w-full overflow-hidden bg-[#064D3B] py-20 md:py-28 lg:py-32 text-[#F5F0E6]"
      >
        {/* Soft Dimensional Lighting & Organic Botanical Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_22%_24%,rgba(140,169,138,0.22),transparent_48%),radial-gradient(circle_at_78%_76%,rgba(184,121,84,0.18),transparent_50%),radial-gradient(circle_at_50%_50%,rgba(7,56,46,0.45),rgba(7,56,46,0.92))]"
        />

        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.08]"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 620"
          fill="none"
        >
          <circle cx="210" cy="110" r="240" stroke="#E8CEAA" strokeWidth="1.2" />
          <circle cx="1230" cy="510" r="270" stroke="#B5C9A5" strokeWidth="1.2" />
          <path
            d="M-40 520C210 380 420 260 660 220C540 390 290 520 -40 520Z"
            stroke="#B5C9A5"
            strokeWidth="1.2"
          />
          <path
            d="M1480 90C1230 220 1010 340 770 380C890 210 1140 90 1480 90Z"
            stroke="#E8CEAA"
            strokeWidth="1.2"
          />
        </svg>

        <div className="relative mx-auto max-w-[1280px] px-6 md:px-10">
          <div className="relative overflow-hidden rounded-[32px] border border-[#B5C9A5]/22 bg-[#07382E]/78 px-6 py-16 shadow-[0_36px_80px_-24px_rgba(4,24,18,0.68),inset_0_1px_0_rgba(232,206,170,0.2)] sm:px-12 md:py-22 lg:px-16">
            {/* Floating Left Layered 3D Documents & Botanical Leaf (Desktop & Tablet) */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: leftDocX, y: scrollDocShift }}
              animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -left-8 top-8 hidden w-48 opacity-90 md:block lg:left-4 lg:w-56"
            >
              <motion.div style={prefersReducedMotion ? undefined : { y: leftDocY }}>
              <svg
                viewBox="0 0 220 220"
                className="w-full drop-shadow-[0_24px_34px_rgba(4,24,18,0.5)]"
                fill="none"
              >
                {/* Back sage sheet */}
                <rect
                  x="26"
                  y="36"
                  width="126"
                  height="152"
                  rx="14"
                  transform="rotate(-12 26 36)"
                  fill="#8CA98A"
                  fillOpacity="0.88"
                />
                {/* Middle warm beige sheet */}
                <rect
                  x="42"
                  y="28"
                  width="126"
                  height="152"
                  rx="14"
                  transform="rotate(-5 42 28)"
                  fill="#E8CEAA"
                />
                {/* Front cream PDF sheet */}
                <path
                  d="M58 24H150L174 48V166C174 172.627 168.627 178 162 178H58C51.3726 178 46 172.627 46 166V36C46 29.3726 51.3726 24 58 24Z"
                  fill="#FAF6ED"
                />
                <path d="M150 24V42C150 45.3137 152.686 48 156 48H174" fill="#E8CEAA" />
                <rect x="66" y="48" width="48" height="5.5" rx="2.75" fill="#985A40" />
                <rect x="66" y="66" width="84" height="4.5" rx="2.25" fill="#242722" fillOpacity="0.24" />
                <rect x="66" y="78" width="72" height="4.5" rx="2.25" fill="#242722" fillOpacity="0.2" />
                <rect x="66" y="90" width="78" height="4.5" rx="2.25" fill="#242722" fillOpacity="0.2" />
                <rect x="64" y="108" width="88" height="16" rx="4" fill="#B5C9A5" fillOpacity="0.55" />
                <rect x="70" y="114" width="66" height="4.5" rx="2.25" fill="#064D3B" />
              </svg>
              </motion.div>
            </motion.div>

            {/* Floating Right Layered Paper Sheets & Summary Card */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: rightDocX, y: scrollDocShift }}
              animate={prefersReducedMotion ? undefined : { y: [0, -9, 0] }}
              transition={{ duration: 4.8, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute -right-8 bottom-6 hidden w-48 opacity-90 md:block lg:right-4 lg:w-56"
            >
              <motion.div style={prefersReducedMotion ? undefined : { y: rightDocY }}>
              <svg
                viewBox="0 0 220 210"
                className="w-full drop-shadow-[0_24px_34px_rgba(4,24,18,0.52)]"
                fill="none"
              >
                {/* Rear terracotta sheet */}
                <rect
                  x="44"
                  y="24"
                  width="126"
                  height="148"
                  rx="14"
                  transform="rotate(10 44 24)"
                  fill="#B87954"
                />
                {/* Cream sheet */}
                <rect
                  x="36"
                  y="32"
                  width="128"
                  height="148"
                  rx="14"
                  transform="rotate(3 36 32)"
                  fill="#FAF6ED"
                />
                <rect x="56" y="54" width="44" height="5" rx="2.5" fill="#064D3B" />
                <rect x="56" y="70" width="84" height="4.5" rx="2.25" fill="#242722" fillOpacity="0.25" />
                <rect x="56" y="82" width="74" height="4.5" rx="2.25" fill="#242722" fillOpacity="0.2" />
                {/* Front dark emerald floating insight card */}
                <rect
                  x="18"
                  y="116"
                  width="126"
                  height="68"
                  rx="12"
                  fill="#064D3B"
                  stroke="#E8CEAA"
                  strokeWidth="1.5"
                />
                <rect x="34" y="134" width="48" height="4.5" rx="2.25" fill="#E8CEAA" />
                <rect x="34" y="148" width="90" height="4.5" rx="2.25" fill="#F5F0E6" fillOpacity="0.8" />
                <rect x="34" y="160" width="62" height="4.5" rx="2.25" fill="#B5C9A5" fillOpacity="0.85" />
              </svg>
              </motion.div>
            </motion.div>

            {/* Gently Swaying Botanical Leaves */}
            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: leafShiftX, y: scrollLeafShift }}
              animate={prefersReducedMotion ? undefined : { rotate: [-3, 3, -3], y: [0, -6, 0] }}
              transition={{ duration: 6.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute right-14 top-8 hidden lg:block"
            >
              <motion.svg
                style={prefersReducedMotion ? undefined : { y: leafShiftY }}
                viewBox="0 0 110 110"
                className="h-24 w-24 opacity-85"
                fill="none"
              >
                <path
                  d="M22 88C22 46 48 20 88 18C86 58 60 84 22 88Z"
                  fill="#8CA98A"
                  fillOpacity="0.32"
                  stroke="#B5C9A5"
                  strokeWidth="1.6"
                />
                <path
                  d="M16 94C38 72 60 48 83 24"
                  stroke="#E8CEAA"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </motion.svg>
            </motion.div>

            <motion.div
              aria-hidden="true"
              style={prefersReducedMotion ? undefined : { x: leafShiftX, y: scrollLeafShift }}
              animate={prefersReducedMotion ? undefined : { rotate: [3, -3, 3], y: [0, -5, 0] }}
              transition={{ duration: 5.6, delay: 0.5, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute left-16 bottom-8 hidden lg:block"
            >
              <motion.svg
                style={prefersReducedMotion ? undefined : { y: leafShiftY }}
                viewBox="0 0 100 100"
                className="h-20 w-20 opacity-80"
                fill="none"
              >
                <path
                  d="M80 82C42 78 20 54 18 18C54 20 78 44 80 82Z"
                  fill="#B87954"
                  fillOpacity="0.28"
                  stroke="#E8CEAA"
                  strokeWidth="1.5"
                />
                <path
                  d="M85 88C64 66 44 45 23 23"
                  stroke="#B5C9A5"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </motion.svg>
            </motion.div>

            {/* Center Editorial Copy & Dual CTAs */}
            <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.5, ease: FOLIC_MOTION.easeEditorial }}
                className="font-mono text-xs font-medium tracking-[0.2em] text-[#B5C9A5]"
              >
                08 · BEGIN WITH FOLIC
              </motion.p>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.68, delay: 0.08, ease: FOLIC_MOTION.easeEditorial }}
                className="mt-5 font-display text-[clamp(2.35rem,4.5vw,3.9rem)] font-semibold leading-[1.06] tracking-tight text-[#E8CEAA]"
              >
                One Document.
                <span className="mt-1.5 block italic font-medium text-[#F5F0E6]">
                  Endless Possibilities.
                </span>
              </motion.h2>

              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.62, delay: 0.16, ease: FOLIC_MOTION.easeEditorial }}
                className="mt-5 max-w-[48ch] text-base leading-relaxed text-[#F5F0E6]/84 md:text-lg"
              >
                Discover a smarter way to understand information. Upload, explore, and transform
                your documents with FOLIC.
              </motion.p>

              {/* Interactive Rounded Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.58, delay: 0.24, ease: FOLIC_MOTION.easeEditorial }}
                className="mt-9 flex flex-wrap items-center justify-center gap-4"
              >
                <button
                  type="button"
                  onClick={handleStartExploring}
                  className="group inline-flex min-h-[50px] items-center gap-2.5 rounded-full bg-[#E8CEAA] px-8 py-3.5 text-sm font-semibold text-[#242722] shadow-[0_14px_34px_-10px_rgba(232,206,170,0.52)] transition-all duration-150 hover:-translate-y-[2px] hover:bg-[#F5F0E6] active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
                >
                  <span>{session ? 'Open Workspace' : 'Start Exploring'}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={() => scrollToSection(['features', 'capability-cards'])}
                  className="group inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#E8CEAA]/45 bg-[#064D3B]/45 px-7 py-3.5 text-sm font-medium text-[#E8CEAA] transition-all duration-150 hover:-translate-y-[1px] hover:border-[#F5F0E6] hover:bg-[#064D3B]/80 hover:text-[#F5F0E6] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8CEAA]"
                >
                  <Compass className="h-4 w-4 transition-transform duration-200 group-hover:rotate-12" />
                  <span>Discover Features</span>
                </button>
              </motion.div>

              {session && (
                <p className="mt-4 text-xs text-[#B5C9A5]">
                  Signed in as <span className="font-semibold text-[#E8CEAA] capitalize">{session.name}</span> — click above to jump straight into the workspace.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      <NavAuthModal
        isOpen={authOpen}
        initialMode="signup"
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(newSession) => {
          setSession(newSession);
          setTimeout(() => scrollToSection(['workspace']), 180);
        }}
      />
    </>
  );
}
