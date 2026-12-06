import React from 'react';

interface PortalCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  tone?: 'white' | 'alt' | 'ice';
}

const PAD_CLASSES = {
  none: '',
  sm: 'p-3.5',
  md: 'p-4 sm:p-5',
  lg: 'p-5 sm:p-6',
};

const TONE_CLASSES = {
  white: 'bg-white border-hairline text-[#0F172A]',
  alt: 'bg-[#F8FAFC] border-hairline text-[#0F172A]',
  ice: 'bg-surface-tint border-brand-tint text-[#0F172A]',
};

export const PortalCard: React.FC<PortalCardProps> = ({
  children,
  className = '',
  padding = 'md',
  tone = 'white',
}) => {
  return (
    <div
      className={`nx-card rounded-[2px] border ${TONE_CLASSES[tone]} ${PAD_CLASSES[padding]} ${className}`.trim()}
    >
      {children}
    </div>
  );
};
