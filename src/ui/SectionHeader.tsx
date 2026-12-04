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
    <div className="pb-3 border-b border-[#D8DDE2] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
      <div className="flex items-start gap-3">
        <span
          className="w-1 self-stretch rounded-full shrink-0 mt-0.5"
          style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
          aria-hidden="true"
        />
        <div>
          <HeadingTag
            className="text-base sm:text-xl font-extrabold uppercase tracking-wide leading-snug"
            style={{ color: 'var(--nx-accent-deep, #004A99)' }}
          >
            {title}
          </HeadingTag>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#475569] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
      </div>

      {(rightSlot || (actionLabel && onAction)) && (
        <div className="flex items-center gap-2 shrink-0 pl-4 sm:pl-0">
          {rightSlot}
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="inline-flex items-center gap-1 text-xs font-bold hover:underline cursor-pointer"
              style={{ color: 'var(--nx-accent, #0B66B2)' }}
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
