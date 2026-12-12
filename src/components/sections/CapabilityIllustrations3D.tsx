import React from 'react';
import { motion, MotionValue, useReducedMotion, useTransform } from 'motion/react';

export type CapabilityCardId =
  | 'smart-pdf-chat'
  | 'ai-summarizer'
  | 'flashcard-studio'
  | 'quiz-generator'
  | 'multilingual-ai'
  | 'knowledge-extractor';

interface IllustrationProps {
  id: CapabilityCardId;
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
}

export function CapabilityIllustration3D({ id, mouseX, mouseY }: IllustrationProps) {
  const prefersReducedMotion = useReducedMotion();
  const layerBackX = useTransform(mouseX, [-0.5, 0.5], [-6, 6]);
  const layerBackY = useTransform(mouseY, [-0.5, 0.5], [-6, 6]);
  const layerFrontX = useTransform(mouseX, [-0.5, 0.5], [10, -10]);
  const layerFrontY = useTransform(mouseY, [-0.5, 0.5], [8, -8]);

  const floatBack = prefersReducedMotion ? undefined : { y: [0, -4, 0] };
  const floatFront = prefersReducedMotion ? undefined : { y: [0, -6, 0] };

  switch (id) {
    case 'smart-pdf-chat':
      return (
        <div className="relative h-44 w-full select-none">
          {/* Soft 3D Ground Shadow */}
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#07382E]/28 blur-md"
          />
          {/* Back Layered Document */}
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_14px_20px_rgba(7,56,46,0.28)]" fill="none">
              {/* Back sheet */}
              <rect x="44" y="20" width="96" height="122" rx="10" transform="rotate(-7 44 20)" fill="#E8CEAA" />
              {/* Main Cream Document */}
              <path
                d="M58 18H132L154 40V136C154 141.523 149.523 146 144 146H58C52.4772 146 48 141.523 48 136V28C48 22.4772 52.4772 18 58 18Z"
                fill="#FAF6ED"
                stroke="#07382E"
                strokeOpacity="0.16"
                strokeWidth="1.5"
              />
              {/* Folded corner */}
              <path d="M132 18V34C132 37.3137 134.686 40 138 40H154" fill="#E8CEAA" />
              {/* Document lines */}
              <rect x="64" y="42" width="46" height="5" rx="2.5" fill="#064D3B" fillOpacity="0.7" />
              <rect x="64" y="58" width="72" height="4" rx="2" fill="#242722" fillOpacity="0.24" />
              <rect x="64" y="70" width="64" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
              <rect x="64" y="82" width="68" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
              {/* Highlighted citation line */}
              <rect x="62" y="96" width="74" height="10" rx="3" fill="#B5C9A5" fillOpacity="0.65" />
              <rect x="64" y="99" width="58" height="4" rx="2" fill="#064D3B" />
              {/* Botanical leaf accent */}
              <path
                d="M66 130C66 121 72 115 80 115C79 124 74 129 66 130Z"
                fill="#064D3B"
                fillOpacity="0.22"
                stroke="#064D3B"
                strokeWidth="1.3"
              />
            </svg>
          </motion.div>

          {/* Elevated Front AI Conversation Bubble */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={floatFront}
            transition={{ duration: 3.9, delay: 0.4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-4 bottom-4 sm:right-6"
          >
            <svg viewBox="0 0 110 82" className="h-20 w-28 drop-shadow-[0_14px_18px_rgba(7,56,46,0.35)]" fill="none">
              <rect x="6" y="8" width="96" height="56" rx="14" fill="#07382E" />
              <rect x="6.75" y="8.75" width="94.5" height="54.5" rx="13.25" stroke="#E8CEAA" strokeOpacity="0.45" strokeWidth="1.5" />
              <path d="M24 63L18 75L36 63H24Z" fill="#07382E" />
              <rect x="22" y="25" width="54" height="5" rx="2.5" fill="#E8CEAA" />
              <rect x="22" y="37" width="64" height="4.5" rx="2.25" fill="#F5F0E6" fillOpacity="0.72" />
              <rect x="22" y="48" width="38" height="4.5" rx="2.25" fill="#B5C9A5" fillOpacity="0.8" />
            </svg>
          </motion.div>
        </div>
      );

    case 'ai-summarizer':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-[#242722]/25 blur-md"
          />
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 5.1, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_14px_20px_rgba(36,39,34,0.28)]" fill="none">
              {/* Bottom layer sheet */}
              <rect x="52" y="42" width="112" height="96" rx="10" transform="rotate(-10 52 42)" fill="#8CA98A" />
              {/* Middle sheet */}
              <rect x="56" y="32" width="112" height="100" rx="10" transform="rotate(-3 56 32)" fill="#E8CEAA" />
              {/* Top cream summary sheet */}
              <rect x="58" y="22" width="112" height="108" rx="10" fill="#FAF6ED" stroke="#242722" strokeOpacity="0.14" strokeWidth="1.5" />
              {/* Terracotta top rule */}
              <rect x="74" y="38" width="34" height="5" rx="2.5" fill="#985A40" />
              <rect x="74" y="52" width="78" height="5" rx="2.5" fill="#242722" fillOpacity="0.75" />
              <rect x="74" y="66" width="70" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              <rect x="74" y="76" width="76" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              <rect x="74" y="86" width="54" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              {/* Distilled insight bracket */}
              <rect x="74" y="100" width="76" height="16" rx="4" fill="#064D3B" fillOpacity="0.12" />
              <rect x="82" y="106" width="56" height="4" rx="2" fill="#064D3B" />
            </svg>
          </motion.div>

          {/* Floating brass clip & distilled badge */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={prefersReducedMotion ? undefined : { y: [0, -6, 0], rotate: [2, -1, 2] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-6 top-3"
          >
            <svg viewBox="0 0 64 56" className="h-14 w-16 drop-shadow-[0_10px_14px_rgba(36,39,34,0.28)]" fill="none">
              <rect x="8" y="10" width="48" height="34" rx="9" fill="#07382E" stroke="#E8CEAA" strokeWidth="1.5" />
              <path d="M22 24H42M22 31H34" stroke="#E8CEAA" strokeWidth="2.5" strokeLinecap="round" />
            </svg>
          </motion.div>
        </div>
      );

    case 'flashcard-studio':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-[#242722]/32 blur-md"
          />
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_16px_22px_rgba(36,39,34,0.34)]" fill="none">
              {/* Rear sage card */}
              <rect x="44" y="24" width="116" height="74" rx="11" transform="rotate(-11 44 24)" fill="#8CA98A" />
              {/* Middle beige card */}
              <rect x="54" y="34" width="116" height="74" rx="11" transform="rotate(-4 54 34)" fill="#E8CEAA" />
              {/* Front Cream Flashcard */}
              <rect x="52" y="54" width="124" height="80" rx="12" fill="#FAF6ED" stroke="#242722" strokeOpacity="0.14" strokeWidth="1.5" />
              <rect x="68" y="70" width="38" height="4.5" rx="2.25" fill="#985A40" />
              <rect x="68" y="84" width="88" height="6" rx="3" fill="#242722" fillOpacity="0.82" />
              <rect x="68" y="97" width="70" height="4" rx="2" fill="#242722" fillOpacity="0.25" />
              {/* Leaf corner emblem */}
              <path
                d="M150 116C150 107 156 102 163 102C162 110 157 115 150 116Z"
                fill="#064D3B"
                fillOpacity="0.25"
                stroke="#064D3B"
                strokeWidth="1.4"
              />
            </svg>
          </motion.div>

          {/* Elevated recall card */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={floatFront}
            transition={{ duration: 3.7, delay: 0.3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-5 top-4"
          >
            <svg viewBox="0 0 68 50" className="h-12 w-16 drop-shadow-[0_10px_16px_rgba(36,39,34,0.3)]" fill="none">
              <rect x="4" y="4" width="60" height="42" rx="9" fill="#064D3B" stroke="#E8CEAA" strokeWidth="1.5" />
              <path d="M24 25L30 31L44 18" stroke="#E8CEAA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </div>
      );

    case 'quiz-generator':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-[#04241D]/45 blur-md"
          />
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 4.9, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_16px_24px_rgba(4,24,18,0.45)]" fill="none">
              {/* Back quiz sheet */}
              <rect x="46" y="24" width="118" height="120" rx="12" transform="rotate(6 46 24)" fill="#8CA98A" fillOpacity="0.88" />
              {/* Primary cream quiz card */}
              <rect x="48" y="20" width="120" height="122" rx="12" fill="#FAF6ED" />
              <rect x="64" y="36" width="62" height="5" rx="2.5" fill="#064D3B" />
              {/* Option A */}
              <rect x="64" y="54" width="88" height="18" rx="5" fill="#E8CEAA" fillOpacity="0.45" />
              <circle cx="75" cy="63" r="4" stroke="#242722" strokeOpacity="0.45" strokeWidth="1.5" />
              <rect x="85" y="61" width="52" height="4" rx="2" fill="#242722" fillOpacity="0.35" />
              {/* Option B (selected correct) */}
              <rect x="64" y="79" width="88" height="20" rx="5" fill="#064D3B" />
              <circle cx="75" cy="89" r="4.5" fill="#E8CEAA" />
              <rect x="85" y="87" width="54" height="4" rx="2" fill="#F5F0E6" />
              {/* Option C */}
              <rect x="64" y="106" width="88" height="18" rx="5" fill="#E8CEAA" fillOpacity="0.45" />
              <circle cx="75" cy="115" r="4" stroke="#242722" strokeOpacity="0.45" strokeWidth="1.5" />
              <rect x="85" y="113" width="46" height="4" rx="2" fill="#242722" fillOpacity="0.35" />
            </svg>
          </motion.div>

          {/* Elevated Check Medallion */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={floatFront}
            transition={{ duration: 4.0, delay: 0.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-5 bottom-4"
          >
            <svg viewBox="0 0 64 64" className="h-14 w-14 drop-shadow-[0_12px_18px_rgba(4,24,18,0.45)]" fill="none">
              <circle cx="32" cy="32" r="24" fill="#B87954" stroke="#FAF6ED" strokeWidth="2" />
              <path d="M22 32.5L29 39.5L43 24.5" stroke="#FAF6ED" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.div>
        </div>
      );

    case 'multilingual-ai':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-[#1C120D]/40 blur-md"
          />
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 5.0, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_16px_22px_rgba(28,18,13,0.4)]" fill="none">
              {/* Orbital botanical rings */}
              <circle cx="110" cy="84" r="52" stroke="#E8CEAA" strokeOpacity="0.35" strokeWidth="1.4" strokeDasharray="5 5" />
              <ellipse cx="110" cy="84" rx="52" ry="22" transform="rotate(-18 110 84)" stroke="#B5C9A5" strokeOpacity="0.55" strokeWidth="1.4" />
              {/* Left tile */}
              <rect x="34" y="48" width="58" height="58" rx="12" transform="rotate(-8 34 48)" fill="#E8CEAA" />
              <text x="50" y="84" fill="#242722" fontFamily="Georgia, serif" fontSize="24" fontWeight="600">
                Aa
              </text>
              {/* Right tile */}
              <rect x="122" y="34" width="58" height="58" rx="12" transform="rotate(8 122 34)" fill="#8CA98A" />
              <text x="137" y="72" fill="#07382E" fontFamily="sans-serif" fontSize="22" fontWeight="700">
                文
              </text>
            </svg>
          </motion.div>

          {/* Elevated front cream language card */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={floatFront}
            transition={{ duration: 3.8, delay: 0.35, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute bottom-3 left-1/2 -translate-x-1/2"
          >
            <svg viewBox="0 0 84 62" className="h-16 w-20 drop-shadow-[0_12px_18px_rgba(28,18,13,0.45)]" fill="none">
              <rect x="6" y="6" width="72" height="50" rx="11" fill="#FAF6ED" stroke="#B87954" strokeWidth="1.8" />
              <text x="20" y="38" fill="#064D3B" fontFamily="Georgia, serif" fontSize="20" fontWeight="600">
                É · अ
              </text>
            </svg>
          </motion.div>
        </div>
      );

    case 'knowledge-extractor':
      return (
        <div className="relative h-44 w-full select-none">
          <div
            aria-hidden="true"
            className="absolute bottom-3 left-1/2 h-5 w-40 -translate-x-1/2 rounded-full bg-[#242722]/20 blur-md"
          />
          <motion.div
            style={{ x: layerBackX, y: layerBackY }}
            animate={floatBack}
            transition={{ duration: 4.7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg viewBox="0 0 220 165" className="h-40 w-52 drop-shadow-[0_14px_20px_rgba(36,39,34,0.2)]" fill="none">
              {/* Base cream PDF */}
              <rect x="44" y="42" width="100" height="106" rx="11" fill="#FAF6ED" stroke="#242722" strokeOpacity="0.14" strokeWidth="1.5" />
              <rect x="60" y="60" width="66" height="5" rx="2.5" fill="#985A40" />
              <rect x="60" y="75" width="68" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              <rect x="60" y="87" width="54" height="4" rx="2" fill="#242722" fillOpacity="0.22" />
              <rect x="58" y="102" width="72" height="14" rx="4" fill="#8CA98A" fillOpacity="0.4" />
              <rect x="64" y="107" width="56" height="4" rx="2" fill="#064D3B" />
              {/* Extraction filaments */}
              <path d="M118 62C136 44 148 40 162 38" stroke="#064D3B" strokeWidth="1.5" strokeDasharray="3 3" />
              <path d="M126 108C146 98 158 92 170 86" stroke="#985A40" strokeWidth="1.5" strokeDasharray="3 3" />
            </svg>
          </motion.div>

          {/* Floating extracted knowledge prism & leaf badge */}
          <motion.div
            style={{ x: layerFrontX, y: layerFrontY }}
            animate={floatFront}
            transition={{ duration: 3.9, delay: 0.25, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-4 top-3 sm:right-6"
          >
            <svg viewBox="0 0 88 94" className="h-24 w-22 drop-shadow-[0_12px_18px_rgba(7,56,46,0.28)]" fill="none">
              <rect x="20" y="8" width="56" height="32" rx="9" fill="#064D3B" />
              <rect x="30" y="21" width="36" height="5" rx="2.5" fill="#E8CEAA" />
              <rect x="10" y="52" width="64" height="32" rx="9" fill="#985A40" />
              <circle cx="24" cy="68" r="5" fill="#FAF6ED" />
              <rect x="34" y="66" width="30" height="4.5" rx="2.25" fill="#FAF6ED" />
            </svg>
          </motion.div>
        </div>
      );
  }
}
