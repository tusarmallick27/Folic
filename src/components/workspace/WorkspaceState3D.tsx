import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export function WorkspaceEmptyState3D() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="relative mx-auto h-40 w-52 select-none" aria-hidden="true">
      <div className="absolute bottom-3 left-1/2 h-5 w-36 -translate-x-1/2 rounded-full bg-[#07382E]/18 blur-md" />
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-full w-full items-center justify-center"
      >
        <svg
          viewBox="0 0 210 155"
          className="h-38 w-48 drop-shadow-[0_16px_26px_rgba(7,56,46,0.18)]"
          fill="none"
        >
          {/* Back layered sage document */}
          <rect
            x="48"
            y="24"
            width="92"
            height="112"
            rx="11"
            transform="rotate(-8 48 24)"
            fill="#B5C9A5"
          />
          {/* Middle warm beige sheet */}
          <rect
            x="56"
            y="20"
            width="92"
            height="112"
            rx="11"
            transform="rotate(-2 56 20)"
            fill="#E8CEAA"
          />
          {/* Front cream sheet */}
          <path
            d="M64 18H134L154 38V124C154 129.523 149.523 134 144 134H64C58.4772 134 54 129.523 54 124V28C54 22.4772 58.4772 18 64 18Z"
            fill="#FAF6ED"
            stroke="#064D3B"
            strokeOpacity="0.22"
            strokeWidth="1.5"
          />
          <path d="M134 18V32C134 35.3137 136.686 38 140 38H154" fill="#E8CEAA" />
          <rect x="70" y="42" width="44" height="5" rx="2.5" fill="#985A40" />
          <rect x="70" y="56" width="66" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
          <rect x="70" y="68" width="58" height="4" rx="2" fill="#242722" fillOpacity="0.16" />
          <rect x="70" y="80" width="62" height="4" rx="2" fill="#242722" fillOpacity="0.16" />
          {/* Botanical leaf detail */}
          <path
            d="M72 114C72 104 78 98 87 98C86 107 80 113 72 114Z"
            fill="#064D3B"
            fillOpacity="0.22"
            stroke="#064D3B"
            strokeWidth="1.35"
          />
        </svg>
      </motion.div>
    </div>
  );
}

export function WorkspaceLoading3D() {
  const prefersReducedMotion = useReducedMotion();
  return (
    <div className="relative mx-auto h-36 w-48 select-none" aria-hidden="true">
      <div className="absolute bottom-2 left-1/2 h-4 w-32 -translate-x-1/2 rounded-full bg-[#07382E]/20 blur-md" />
      <motion.div
        animate={prefersReducedMotion ? undefined : { y: [0, -5, 0], rotate: [-1, 1, -1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-full w-full items-center justify-center"
      >
        <svg
          viewBox="0 0 190 140"
          className="h-32 w-44 drop-shadow-[0_14px_22px_rgba(7,56,46,0.2)]"
          fill="none"
        >
          <rect x="44" y="20" width="96" height="104" rx="11" fill="#FAF6ED" stroke="#064D3B" strokeOpacity="0.25" strokeWidth="1.5" />
          <rect x="58" y="38" width="48" height="5" rx="2.5" fill="#064D3B" />
          <rect x="58" y="52" width="68" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
          <rect x="58" y="64" width="60" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
          <rect x="58" y="76" width="64" height="4" rx="2" fill="#242722" fillOpacity="0.2" />
        </svg>
      </motion.div>

      {!prefersReducedMotion && (
        <motion.div
          animate={{ y: [-38, 34, -38] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-x-10 top-1/2 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#064D3B] to-transparent"
        />
      )}
    </div>
  );
}
