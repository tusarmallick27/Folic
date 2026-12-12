import React from 'react';
import { motion, MotionValue, useReducedMotion, useTransform } from 'motion/react';

export type AudienceId = 'students' | 'researchers' | 'professionals' | 'educators';

interface AudienceIllustrationProps {
  id: AudienceId;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export function AudienceIllustration3D({
  id,
  mouseX,
  mouseY,
}: AudienceIllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const backX = useTransform(mouseX, [-0.5, 0.5], [-6, 6]);
  const backY = useTransform(mouseY, [-0.5, 0.5], [-6, 6]);
  const frontX = useTransform(mouseX, [-0.5, 0.5], [9, -9]);
  const frontY = useTransform(mouseY, [-0.5, 0.5], [8, -8]);

  const floatBack = prefersReducedMotion ? undefined : { y: [0, -5, 0] };
  const floatFront = prefersReducedMotion ? undefined : { y: [0, -6, 0] };

  switch (id) {
    case 'students':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#07382E]/26 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 210 160"
              className="h-40 w-52 drop-shadow-[0_16px_24px_rgba(7,56,46,0.28)]"
              fill="none"
            >
              {/* Textbook base cover */}
              <rect
                x="44"
                y="34"
                width="116"
                height="98"
                rx="10"
                transform="rotate(-5 44 34)"
                fill="#07382E"
              />
              {/* Stacked pages */}
              <rect
                x="52"
                y="28"
                width="110"
                height="98"
                rx="9"
                transform="rotate(-2 52 28)"
                fill="#E8CEAA"
              />
              <rect
                x="56"
                y="22"
                width="108"
                height="98"
                rx="9"
                fill="#FAF6ED"
                stroke="#07382E"
                strokeOpacity="0.16"
                strokeWidth="1.4"
              />
              {/* Textbook chapter typography */}
              <rect x="72" y="40" width="38" height="4.5" rx="2.25" fill="#985A40" />
              <rect x="72" y="54" width="76" height="5" rx="2.5" fill="#242722" fillOpacity="0.78" />
              <rect x="72" y="67" width="66" height="4" rx="2" fill="#242722" fillOpacity="0.24" />
              <rect x="72" y="78" width="72" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              {/* Highlighted note line */}
              <rect x="70" y="92" width="76" height="12" rx="4" fill="#B5C9A5" fillOpacity="0.55" />
              <rect x="74" y="96" width="54" height="4" rx="2" fill="#064D3B" />
            </svg>
          </motion.div>

          {/* Floating Study Flashcard */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={prefersReducedMotion ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 3.9, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-4 bottom-3"
          >
            <svg
              viewBox="0 0 88 62"
              className="h-16 w-22 drop-shadow-[0_12px_18px_rgba(7,56,46,0.34)]"
              fill="none"
            >
              <rect x="4" y="4" width="80" height="54" rx="11" fill="#064D3B" stroke="#E8CEAA" strokeWidth="1.5" />
              <rect x="16" y="18" width="32" height="4" rx="2" fill="#E8CEAA" />
              <rect x="16" y="29" width="54" height="4" rx="2" fill="#F5F0E6" fillOpacity="0.8" />
              <rect x="16" y="39" width="40" height="4" rx="2" fill="#B5C9A5" fillOpacity="0.8" />
            </svg>
          </motion.div>
        </div>
      );

    case 'researchers':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#242722]/25 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 210 160"
              className="h-40 w-52 drop-shadow-[0_16px_24px_rgba(36,39,34,0.28)]"
              fill="none"
            >
              {/* Rear citation folio */}
              <rect
                x="46"
                y="26"
                width="102"
                height="112"
                rx="10"
                transform="rotate(-7 46 26)"
                fill="#8CA98A"
              />
              {/* Main research monograph sheet */}
              <rect
                x="58"
                y="20"
                width="106"
                height="116"
                rx="10"
                fill="#FAF6ED"
                stroke="#242722"
                strokeOpacity="0.14"
                strokeWidth="1.4"
              />
              <rect x="72" y="36" width="44" height="4.5" rx="2.25" fill="#064D3B" />
              <rect x="72" y="48" width="76" height="5" rx="2.5" fill="#242722" fillOpacity="0.78" />
              {/* Research curve chart box */}
              <rect
                x="72"
                y="62"
                width="78"
                height="44"
                rx="6"
                fill="#E8CEAA"
                fillOpacity="0.35"
                stroke="#985A40"
                strokeOpacity="0.3"
              />
              <path
                d="M78 96C92 78 106 94 120 74C128 66 136 72 144 68"
                stroke="#064D3B"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <rect x="72" y="114" width="60" height="4" rx="2" fill="#242722" fillOpacity="0.25" />
            </svg>
          </motion.div>

          {/* Elevated Citation & Magnifier Node */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatFront}
            transition={{ duration: 3.8, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-5 top-4"
          >
            <svg
              viewBox="0 0 68 68"
              className="h-16 w-16 drop-shadow-[0_12px_18px_rgba(36,39,34,0.3)]"
              fill="none"
            >
              <circle cx="30" cy="30" r="20" fill="#07382E" stroke="#E8CEAA" strokeWidth="2.2" />
              <circle cx="30" cy="30" r="10" stroke="#B5C9A5" strokeWidth="1.6" />
              <path d="M44 44L58 58" stroke="#E8CEAA" strokeWidth="4" strokeLinecap="round" />
            </svg>
          </motion.div>
        </div>
      );

    case 'professionals':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#04241D]/55 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 210 160"
              className="h-40 w-52 drop-shadow-[0_16px_24px_rgba(4,24,18,0.45)]"
              fill="none"
            >
              {/* Back beige sheet */}
              <rect
                x="52"
                y="28"
                width="106"
                height="110"
                rx="10"
                transform="rotate(6 52 28)"
                fill="#E8CEAA"
              />
              {/* Front cream executive report */}
              <rect
                x="48"
                y="22"
                width="108"
                height="114"
                rx="10"
                fill="#FAF6ED"
              />
              {/* Brass executive header accent */}
              <rect x="64" y="38" width="40" height="5" rx="2.5" fill="#B87954" />
              <rect x="64" y="51" width="76" height="5" rx="2.5" fill="#242722" fillOpacity="0.82" />
              {/* Structured bar metrics */}
              <rect x="64" y="70" width="16" height="44" rx="4" fill="#8CA98A" />
              <rect x="88" y="84" width="16" height="30" rx="4" fill="#B87954" />
              <rect x="112" y="64" width="16" height="50" rx="4" fill="#064D3B" />
              <rect x="136" y="76" width="10" height="38" rx="4" fill="#E8CEAA" />
            </svg>
          </motion.div>

          {/* Elevated Executive Brief Card */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatFront}
            transition={{ duration: 3.7, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-5 bottom-4"
          >
            <svg
              viewBox="0 0 84 58"
              className="h-15 w-21 drop-shadow-[0_12px_18px_rgba(4,24,18,0.45)]"
              fill="none"
            >
              <rect x="4" y="4" width="76" height="50" rx="10" fill="#B87954" stroke="#FAF6ED" strokeWidth="1.5" />
              <rect x="16" y="17" width="34" height="4.5" rx="2.25" fill="#FAF6ED" />
              <rect x="16" y="29" width="52" height="4" rx="2" fill="#E8CEAA" />
              <rect x="16" y="38" width="38" height="4" rx="2" fill="#E8CEAA" />
            </svg>
          </motion.div>
        </div>
      );

    case 'educators':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#242722]/22 blur-md"
          />
          <motion.div
            style={{ x: backX, y: backY }}
            animate={floatBack}
            transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg
              viewBox="0 0 210 160"
              className="h-40 w-52 drop-shadow-[0_14px_22px_rgba(36,39,34,0.22)]"
              fill="none"
            >
              {/* Rear sage sheet */}
              <rect
                x="44"
                y="26"
                width="104"
                height="110"
                rx="10"
                transform="rotate(-8 44 26)"
                fill="#8CA98A"
              />
              {/* Main Cream Syllabus / Quiz Sheet */}
              <rect
                x="56"
                y="20"
                width="108"
                height="116"
                rx="10"
                fill="#FAF6ED"
                stroke="#064D3B"
                strokeOpacity="0.16"
                strokeWidth="1.4"
              />
              <rect x="72" y="36" width="48" height="5" rx="2.5" fill="#064D3B" />
              {/* Quiz option strips */}
              <rect x="72" y="52" width="76" height="16" rx="5" fill="#064D3B" />
              <circle cx="82" cy="60" r="4" fill="#E8CEAA" />
              <rect x="92" y="58" width="44" height="4" rx="2" fill="#FAF6ED" />

              <rect x="72" y="75" width="76" height="16" rx="5" fill="#E8CEAA" fillOpacity="0.5" />
              <circle cx="82" cy="83" r="4" stroke="#242722" strokeOpacity="0.45" strokeWidth="1.4" />
              <rect x="92" y="81" width="40" height="4" rx="2" fill="#242722" fillOpacity="0.3" />

              <rect x="72" y="98" width="76" height="16" rx="5" fill="#E8CEAA" fillOpacity="0.5" />
              <circle cx="82" cy="106" r="4" stroke="#242722" strokeOpacity="0.45" strokeWidth="1.4" />
              <rect x="92" y="104" width="48" height="4" rx="2" fill="#242722" fillOpacity="0.3" />
            </svg>
          </motion.div>

          {/* Elevated Educator Check Medallion */}
          <motion.div
            style={{ x: frontX, y: frontY }}
            animate={floatFront}
            transition={{ duration: 3.9, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-5 bottom-4"
          >
            <svg
              viewBox="0 0 60 60"
              className="h-14 w-14 drop-shadow-[0_12px_18px_rgba(36,39,34,0.26)]"
              fill="none"
            >
              <circle cx="30" cy="30" r="24" fill="#985A40" stroke="#FAF6ED" strokeWidth="2" />
              <path
                d="M20 30.5L27 37.5L41 23"
                stroke="#FAF6ED"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.div>
        </div>
      );
  }
}
