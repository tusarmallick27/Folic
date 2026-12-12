import React from 'react';
import { motion } from 'motion/react';
import { FOLIC_MOTION } from '../../design/tokens';

interface FolicLogoProps {
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md';
  animated?: boolean;
}

export function FolicLogo({
  variant = 'dark',
  size = 'md',
  animated = true,
}: FolicLogoProps) {
  const isLightOnDark = variant === 'light';
  const strokeMain = isLightOnDark ? '#F5F0E6' : '#064D3B';
  const paperTint = isLightOnDark ? '#F5F0E6' : '#064D3B';
  const leafFill = isLightOnDark ? '#B5C9A5' : '#064D3B';
  const accentStroke = isLightOnDark ? '#E8CEAA' : '#985A40';
  const textColor = isLightOnDark ? 'text-[#F5F0E6]' : 'text-[#242722]';
  const iconDim = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';
  const textSize = size === 'sm' ? 'text-[1.35rem]' : 'text-2xl';

  return (
    <motion.span
      className="group/logo inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none"
      initial={animated ? { opacity: 0, x: -6 } : false}
      animate={animated ? { opacity: 1, x: 0 } : undefined}
      transition={{ duration: 0.45, ease: FOLIC_MOTION.easeEditorial }}
    >
      <motion.svg
        viewBox="0 0 38 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0 overflow-visible`}
        aria-hidden="true"
        whileHover={animated ? { scale: 1.05 } : undefined}
        transition={{ duration: 0.2, ease: FOLIC_MOTION.easeEditorial }}
      >
        {/* Back layered sheet */}
        <path
          d="M7 9.5C7 8.39543 7.89543 7.5 9 7.5H20.5"
          stroke={accentStroke}
          strokeOpacity="0.65"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Primary document frame with folded corner */}
        <path
          d="M9.5 6.5H22.2L28.5 12.8V30C28.5 31.1046 27.6046 32 26.5 32H11.5C10.3954 32 9.5 31.1046 9.5 30V6.5Z"
          fill={paperTint}
          fillOpacity={isLightOnDark ? '0.07' : '0.04'}
          stroke={strokeMain}
          strokeWidth="1.7"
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
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeLinecap="round"
        />

        {/* Integrated botanical leaf + central midrib */}
        <motion.g
          style={{ originX: '14.5px', originY: '26.5px' }}
          whileHover={animated ? { rotate: -5, scale: 1.04 } : undefined}
          transition={{ duration: 0.22, ease: FOLIC_MOTION.easeEditorial }}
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
        </motion.g>
      </motion.svg>

      <span
        className={`font-display ${textSize} font-semibold tracking-[0.04em] leading-none transition-colors duration-150 ${textColor}`}
      >
        FOLIC
      </span>
    </motion.span>
  );
}
