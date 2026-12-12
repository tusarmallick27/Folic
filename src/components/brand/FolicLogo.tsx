import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { FOLIC_MOTION } from '../../design/tokens';

export type FolicLogoVariant = 'light' | 'dark';
export type FolicLogoSize = 'xs' | 'sm' | 'md' | 'lg';

interface FolicLogoProps {
  variant?: FolicLogoVariant;
  size?: FolicLogoSize;
  showWordmark?: boolean;
  showTagline?: boolean;
  animated?: boolean;
  hoverEffect?: boolean;
  className?: string;
}

const SIZE_CONFIG: Record<
  FolicLogoSize,
  { icon: string; wordmark: string; gap: string; tagline: string }
> = {
  xs: {
    icon: 'h-6 w-6',
    wordmark: 'text-[1.05rem]',
    gap: 'gap-2',
    tagline: 'text-[10px]',
  },
  sm: {
    icon: 'h-8 w-8',
    wordmark: 'text-[1.35rem]',
    gap: 'gap-2.5',
    tagline: 'text-[11px]',
  },
  md: {
    icon: 'h-9 w-9',
    wordmark: 'text-2xl',
    gap: 'gap-2.5',
    tagline: 'text-xs',
  },
  lg: {
    icon: 'h-11 w-11',
    wordmark: 'text-[1.75rem]',
    gap: 'gap-3',
    tagline: 'text-xs',
  },
};

export function FolicMark({
  variant = 'dark',
  size = 'md',
  hoverEffect = true,
  className = '',
}: {
  variant?: FolicLogoVariant;
  size?: FolicLogoSize;
  hoverEffect?: boolean;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isLightOnDark = variant === 'light';
  const strokeMain = isLightOnDark ? '#F5F0E6' : '#064D3B';
  const paperTint = isLightOnDark ? '#F5F0E6' : '#064D3B';
  const leafFill = isLightOnDark ? '#B5C9A5' : '#064D3B';
  const accentStroke = isLightOnDark ? '#E8CEAA' : '#985A40';
  const iconDim = SIZE_CONFIG[size].icon;

  return (
    <svg
      viewBox="0 0 38 38"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${iconDim} aspect-square shrink-0 overflow-visible transition-transform duration-200 ease-out ${
        hoverEffect && !prefersReducedMotion ? 'group-hover/logo:scale-[1.05]' : ''
      } ${className}`}
      aria-hidden="true"
    >
      {/* Back layered sheet */}
      <path
        d="M7 9.5C7 8.39543 7.89543 7.5 9 7.5H20.5"
        stroke={accentStroke}
        strokeOpacity="0.68"
        strokeWidth="1.45"
        strokeLinecap="round"
      />

      {/* Primary document frame with folded corner */}
      <path
        d="M9.5 6.5H22.2L28.5 12.8V30C28.5 31.1046 27.6046 32 26.5 32H11.5C10.3954 32 9.5 31.1046 9.5 30V6.5Z"
        fill={paperTint}
        fillOpacity={isLightOnDark ? '0.08' : '0.05'}
        stroke={strokeMain}
        strokeWidth="1.75"
        strokeLinejoin="round"
      />

      {/* Folded document corner */}
      <path
        d="M22.2 6.5V11.8C22.2 12.3523 22.6477 12.8 23.2 12.8H28.5"
        stroke={accentStroke}
        strokeWidth="1.55"
        strokeLinejoin="round"
      />

      {/* Subtle editorial text rule */}
      <path
        d="M13.5 13.5H18.5"
        stroke={strokeMain}
        strokeOpacity="0.58"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Integrated botanical leaf + central midrib */}
      <g
        className={`origin-[14.5px_26.5px] transition-transform duration-200 ease-out ${
          hoverEffect && !prefersReducedMotion
            ? 'group-hover/logo:-rotate-[5deg] group-hover/logo:scale-[1.04]'
            : ''
        }`}
      >
        <path
          d="M14.6 25.8C14.6 19.6 18.4 15.6 24.1 15.3C23.8 21.1 20.0 25.1 14.6 25.8Z"
          fill={leafFill}
          fillOpacity={isLightOnDark ? '0.24' : '0.18'}
          stroke={leafFill}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M13.4 27.4C16.3 23.6 19.5 19.8 23.2 16.2"
          stroke={accentStroke}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export function FolicLogo({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  showTagline = false,
  animated = true,
  hoverEffect = true,
  className = '',
}: FolicLogoProps) {
  const prefersReducedMotion = useReducedMotion();
  const isLightOnDark = variant === 'light';
  const textColor = isLightOnDark
    ? 'text-[#F5F0E6] group-hover/logo:text-[#E8CEAA]'
    : 'text-[#242722] group-hover/logo:text-[#064D3B]';
  const taglineColor = isLightOnDark ? 'text-[#E8CEAA]' : 'text-[#064D3B]/80';
  const cfg = SIZE_CONFIG[size];

  const entranceMotion = animated && !prefersReducedMotion;

  return (
    <motion.span
      className={`group/logo inline-flex items-center ${cfg.gap} whitespace-nowrap shrink-0 select-none ${className}`}
      initial={entranceMotion ? { opacity: 0, x: -6 } : false}
      animate={entranceMotion ? { opacity: 1, x: 0 } : undefined}
      transition={{ duration: 0.45, ease: FOLIC_MOTION.easeEditorial }}
    >
      <FolicMark variant={variant} size={size} hoverEffect={hoverEffect} />

      {showWordmark && (
        <span className="inline-flex flex-col leading-none">
          <span
            className={`font-display ${cfg.wordmark} font-semibold tracking-[0.05em] leading-none transition-colors duration-150 ${textColor}`}
          >
            FOLIC
          </span>
          {showTagline && (
            <span className={`mt-1 ${cfg.tagline} font-medium tracking-wide ${taglineColor}`}>
              Knowledge, Beautifully Understood.
            </span>
          )}
        </span>
      )}
    </motion.span>
  );
}

export function FolicBrandedLoader({
  label = 'Loading FOLIC...',
  variant = 'dark',
}: {
  label?: string;
  variant?: FolicLogoVariant;
}) {
  const prefersReducedMotion = useReducedMotion();
  const isLight = variant === 'light';

  return (
    <div
      className="flex flex-col items-center justify-center gap-4 text-center"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-20 w-20 items-center justify-center">
        <span
          aria-hidden="true"
          className={`absolute inset-0 rounded-full border-[2.5px] ${
            isLight
              ? 'border-[#B5C9A5]/25 border-t-[#E8CEAA]'
              : 'border-[#B5C9A5]/45 border-t-[#064D3B]'
          } ${prefersReducedMotion ? '' : 'animate-spin'}`}
        />
        <FolicMark variant={variant} size="lg" hoverEffect={false} />
      </div>

      <div className="space-y-1">
        <span
          className={`block font-display text-lg font-semibold tracking-[0.06em] ${
            isLight ? 'text-[#F5F0E6]' : 'text-[#242722]'
          }`}
        >
          FOLIC
        </span>
        <p
          className={`text-xs font-medium ${
            isLight ? 'text-[#E8CEAA]/90' : 'text-[#242722]/75'
          }`}
        >
          {label}
        </p>
      </div>
    </div>
  );
}
