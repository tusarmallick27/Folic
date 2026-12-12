import React from 'react';

interface EditorialButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export function EditorialButton({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}: EditorialButtonProps) {
  const baseStyles =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#064D3B] disabled:opacity-50 disabled:pointer-events-none cursor-pointer';

  const variantStyles: Record<NonNullable<EditorialButtonProps['variant']>, string> = {
    primary:
      'bg-[#064D3B] text-[#F5F0E6] hover:bg-[#07382E] active:translate-y-[1px] shadow-[0_6px_18px_-6px_rgba(6,77,59,0.45)]',
    secondary:
      'bg-[#E8CEAA] text-[#242722] hover:bg-[#dfc095] active:translate-y-[1px]',
    outline:
      'border border-[#242722]/20 bg-transparent text-[#242722] hover:border-[#064D3B] hover:text-[#064D3B]',
    ghost:
      'bg-transparent text-[#242722]/80 hover:text-[#064D3B] hover:bg-[#064D3B]/5',
  };

  const sizeStyles: Record<NonNullable<EditorialButtonProps['size']>, string> = {
    sm: 'px-3.5 py-2 text-xs min-h-[36px]',
    md: 'px-5 py-2.5 text-sm min-h-[42px]',
    lg: 'px-7 py-3.5 text-sm min-h-[48px]',
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface SectionContainerProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  surface?: 'cream' | 'emerald' | 'beige';
}

export function SectionContainer({
  id,
  children,
  className = '',
  surface = 'cream',
}: SectionContainerProps) {
  const surfaceClass =
    surface === 'emerald'
      ? 'botanical-dark-surface text-[#F5F0E6]'
      : surface === 'beige'
        ? 'bg-[#E8CEAA]/35 text-[#242722]'
        : 'bg-[#F5F0E6] text-[#242722] paper-grain';

  return (
    <section id={id} className={`relative w-full ${surfaceClass} ${className}`}>
      <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">{children}</div>
    </section>
  );
}

export function HairlineDivider({ dark = false }: { dark?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={`h-px w-full ${dark ? 'bg-[#B5C9A5]/20' : 'bg-[#242722]/12'}`}
    />
  );
}

export function EditorialKicker({
  index,
  label,
  dark = false,
}: {
  index?: string;
  label: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-2.5 text-xs font-medium tracking-wide ${
        dark ? 'text-[#B5C9A5]' : 'text-[#985A40]'
      }`}
    >
      {index && <span className="font-mono tabular-nums">{index}.</span>}
      <span>{label}</span>
    </div>
  );
}
