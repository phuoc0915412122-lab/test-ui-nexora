import React from 'react';

export type PortalBadgeTone = 'blue' | 'navy' | 'neutral' | 'success' | 'warning' | 'danger';

interface PortalBadgeProps {
  children: React.ReactNode;
  tone?: PortalBadgeTone;
  className?: string;
}

const TONE_CLASSES: Record<PortalBadgeTone, string> = {
  blue: 'bg-[#EFF6FF] text-[#004A99] border-[#93C5FD]',
  navy: 'bg-[#004A99] text-[#FFFFFF] border-[#003B7A]',
  neutral: 'bg-[#F1F5F9] text-[#0F172A] border-[#CBD5E1]',
  success: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
  warning: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
  danger: 'bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]',
};

export const PortalBadge: React.FC<PortalBadgeProps> = ({
  children,
  tone = 'blue',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
};
