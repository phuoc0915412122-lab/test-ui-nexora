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
  white: 'bg-white border-[#D8DDE2] text-[#0F172A]',
  alt: 'bg-[#F8FAFC] border-[#D8DDE2] text-[#0F172A]',
  ice: 'bg-[#EFF6FF] border-[#93C5FD] text-[#0F172A]',
};

export const PortalCard: React.FC<PortalCardProps> = ({
  children,
  className = '',
  padding = 'md',
  tone = 'white',
}) => {
  return (
    <div
      className={`rounded-lg border shadow-xs ${TONE_CLASSES[tone]} ${PAD_CLASSES[padding]} ${className}`.trim()}
    >
      {children}
    </div>
  );
};
