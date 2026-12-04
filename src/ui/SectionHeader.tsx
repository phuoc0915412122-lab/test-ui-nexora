import React from 'react';
import { ChevronRight } from 'lucide-react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  rightSlot?: React.ReactNode;
  as?: 'h1' | 'h2' | 'h3';
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  subtitle,
  actionLabel,
  onAction,
  rightSlot,
  as = 'h2',
}) => {
  const HeadingTag = as;
  return (
    <div className="border-b-2 border-[#D8DDE2] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
      <div className="flex items-stretch gap-3 pb-3 border-b-[3px] border-brand -mb-[2px]">
        <span
          className="w-[3px] shrink-0 rounded-none bg-brand"
          aria-hidden="true"
        />
        <div>
          <HeadingTag
            className="text-base sm:text-xl font-extrabold uppercase tracking-wide leading-snug text-brand-deep"
          >
            {title}
          </HeadingTag>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
      </div>

      {(rightSlot || (actionLabel && onAction)) && (
        <div className="flex items-center gap-2 shrink-0 pl-4 sm:pl-0 pb-2.5 sm:pb-3">
          {rightSlot}
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1 text-xs font-bold hover:underline cursor-pointer text-brand"
            >
              <span>{actionLabel}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      )}
    </div>
  );
};
