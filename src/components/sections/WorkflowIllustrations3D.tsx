import React from 'react';
import { motion, MotionValue, useReducedMotion, useTransform } from 'motion/react';

export type WorkflowStepId = 'upload' | 'process' | 'understand' | 'discover';

interface WorkflowIllustrationProps {
  id: WorkflowStepId;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export function WorkflowIllustration3D({
  id,
  mouseX,
  mouseY,
}: WorkflowIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const backX = useTransform(mouseX, [-0.5, 0.5], [-5, 5]);
  const backY = useTransform(mouseY, [-0.5, 0.5], [-5, 5]);
  const frontX = useTransform(mouseX, [-0.5, 0.5], [8, -8]);
  const frontY = useTransform(mouseY, [-0.5, 0.5], [7, -7]);

  const floatBack = prefersReducedMotion ? undefined : { y: [0, -5, 0] };
  const floatFront = prefersReducedMotion ? undefined : { y: [0, -6, 0] };

  switch (id) {
    case 'upload':
      return (
        <div className="relative h-40 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#04241D]/55 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 200 150" className="h-36 w-48 drop-shadow-[0_14px_22px_rgba(4,24,18,0.45)]" fill="none">
              {/* Soft base tray */}
              <ellipse cx="100" cy="126" rx="56" ry="11" fill="#064D3B" stroke="#B5C9A5" strokeOpacity="0.3" strokeWidth="1.2" />
              {/* Back sheet */}
              <rect x="60" y="28" width="76" height="90" rx="9" transform="rotate(-7 60 28)" fill="#B5C9A5" fillOpacity="0.35" />
              {/* Floating PDF */}
              <path
                d="M66 20H122L140 38V110C140 114.971 135.971 119 131 119H66C61.0294 119 57 114.971 57 110V29C57 24.0294 61.0294 20 66 20Z"
                fill="#FAF6ED"
                stroke="#E8CEAA"
                strokeWidth="1.4"
              />
              <path d="M122 20V33C122 35.7614 124.239 38 127 38H140" fill="#E8CEAA" />
              <rect x="70" y="38" width="32" height="5" rx="2.5" fill="#985A40" />
              <rect x="70" y="52" width="54" height="4" rx="2" fill="#242722" fillOpacity="0.26" />
              <rect x="70" y="63" width="46" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              <rect x="70" y="74" width="50" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              {/* Botanical leaf detail */}
              <path
                d="M72 104C72 96 77 91 84 91C83 99 78 103 72 104Z"
                fill="#064D3B"
                fillOpacity="0.24"
                stroke="#064D3B"
                strokeWidth="1.2"
              />
            </svg>
          </motion.div>

          {/* Elevated upward trajectory badge */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatFront}
            transition={{ duration: 3.6, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-6 bottom-4"
          >
            <svg viewBox="0 0 54 54" className="h-12 w-12 drop-shadow-[0_10px_16px_rgba(4,24,18,0.45)]" fill="none">
              <circle cx="27" cy="27" r="22" fill="#E8CEAA" stroke="#FAF6ED" strokeWidth="1.5" />
              <path d="M27 34V19M27 19L21 25M27 19L33 25" stroke="#07382E" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </div>
      );

    case 'process':
      return (
        <div className="relative h-40 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#04241D]/55 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 200 150" className="h-36 w-48 drop-shadow-[0_14px_22px_rgba(4,24,18,0.45)]" fill="none">
              {/* Isometric layered extraction plates */}
              <path d="M44 96L100 72L156 96L100 120L44 96Z" fill="#064D3B" stroke="#8CA98A" strokeWidth="1.4" />
              <path d="M44 74L100 50L156 74L100 98L44 74Z" fill="#8CA98A" fillOpacity="0.4" stroke="#E8CEAA" strokeWidth="1.4" />
              <path d="M44 50L100 26L156 50L100 74L44 50Z" fill="#FAF6ED" stroke="#E8CEAA" strokeWidth="1.4" />
              {/* Structured rule lines on top sheet */}
              <path d="M78 48L102 38M86 55L118 42M94 61L122 49" stroke="#064D3B" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </motion.div>

          {/* Animated gentle scanning beam bar */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={prefersReducedMotion ? undefined : { y: [-14, 14, -14] }}
            transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-x-10 top-1/2 -translate-y-1/2"
          >
            <div className="h-[2px] w-full rounded-full bg-gradient-to-r from-transparent via-[#E8CEAA] to-transparent shadow-[0_0_12px_rgba(232,206,170,0.75)]" />
          </motion.div>
        </div>
      );

    case 'understand':
      return (
        <div className="relative h-40 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#04241D]/55 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 200 150" className="h-36 w-48 drop-shadow-[0_14px_22px_rgba(4,24,18,0.45)]" fill="none">
              {/* Orbital AI intelligence rings */}
              <circle cx="100" cy="74" r="46" stroke="#B5C9A5" strokeOpacity="0.35" strokeWidth="1.3" strokeDasharray="4 5" />
              <ellipse cx="100" cy="74" rx="48" ry="20" transform="rotate(-24 100 74)" stroke="#E8CEAA" strokeOpacity="0.6" strokeWidth="1.5" />
              <ellipse cx="100" cy="74" rx="48" ry="20" transform="rotate(24 100 74)" stroke="#B87954" strokeOpacity="0.65" strokeWidth="1.5" />
              {/* Central faceted prism */}
              <polygon points="100,44 124,74 100,104 76,74" fill="#E8CEAA" stroke="#FAF6ED" strokeWidth="1.5" />
              <polygon points="100,44 124,74 100,74" fill="#FAF6ED" fillOpacity="0.45" />
              <polygon points="100,104 76,74 100,74" fill="#B87954" fillOpacity="0.35" />
              {/* Connected nodes */}
              <circle cx="52" cy="54" r="5" fill="#B5C9A5" />
              <circle cx="148" cy="54" r="5" fill="#E8CEAA" />
              <circle cx="145" cy="96" r="5" fill="#B87954" />
            </svg>
          </motion.div>

          {/* Subtle floating prompt bubble */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatBack}
            transition={{ duration: 3.9, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-5 top-4"
          >
            <svg viewBox="0 0 64 46" className="h-11 w-15 drop-shadow-[0_10px_14px_rgba(4,24,18,0.45)]" fill="none">
              <rect x="4" y="4" width="56" height="32" rx="9" fill="#064D3B" stroke="#E8CEAA" strokeWidth="1.4" />
              <rect x="14" y="15" width="32" height="4" rx="2" fill="#E8CEAA" />
              <rect x="14" y="23" width="22" height="4" rx="2" fill="#B5C9A5" />
            </svg>
          </motion.div>
        </div>
      );

    case 'discover':
      return (
        <div className="relative h-40 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-2 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#04241D]/55 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 200 150" className="h-36 w-48 drop-shadow-[0_14px_22px_rgba(4,24,18,0.45)]" fill="none">
              {/* Cascading floating summary sheets */}
              <rect x="44" y="34" width="78" height="90" rx="9" transform="rotate(-11 44 34)" fill="#8CA98A" />
              <rect x="64" y="26" width="80" height="92" rx="9" transform="rotate(4 64 26)" fill="#E8CEAA" />
              <rect x="78" y="32" width="82" height="94" rx="9" fill="#FAF6ED" stroke="#07382E" strokeOpacity="0.18" strokeWidth="1.4" />
              {/* Digest lines */}
              <rect x="92" y="46" width="34" height="4.5" rx="2.25" fill="#985A40" />
              <rect x="92" y="59" width="54" height="4" rx="2" fill="#242722" fillOpacity="0.7" />
              <rect x="92" y="70" width="48" height="4" rx="2" fill="#242722" fillOpacity="0.24" />
              <rect x="92" y="81" width="52" height="4" rx="2" fill="#242722" fillOpacity="0.24" />
              <rect x="92" y="95" width="54" height="16" rx="4" fill="#064D3B" fillOpacity="0.14" />
              <rect x="98" y="101" width="40" height="4" rx="2" fill="#064D3B" />
            </svg>
          </motion.div>

          {/* Floating flashcard/insight accent */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatFront}
            transition={{ duration: 3.7, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-5 bottom-4"
          >
            <svg viewBox="0 0 64 46" className="h-11 w-15 drop-shadow-[0_10px_14px_rgba(4,24,18,0.45)]" fill="none">
              <rect x="4" y="4" width="56" height="38" rx="9" fill="#B87954" stroke="#FAF6ED" strokeWidth="1.4" />
              <rect x="14" y="15" width="24" height="4" rx="2" fill="#FAF6ED" />
              <rect x="14" y="24" width="36" height="4" rx="2" fill="#E8CEAA" />
            </svg>
          </motion.div>
        </div>
      );
  }
}
