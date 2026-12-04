import React from 'react';
import { AlertTriangle, Info, Loader2 } from 'lucide-react';

interface EmptyStateBannerProps {
  variant: 'loading' | 'empty' | 'error';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyStateBanner: React.FC<EmptyStateBannerProps> = ({
  variant,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  const styles =
    variant === 'error'
      ? 'bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]'
      : variant === 'loading'
        ? 'bg-[#EFF6FF] border-[#93C5FD] text-[#004A99]'
        : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]';

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border p-6 text-center space-y-3 ${styles}`}
    >
      <div className="flex justify-center">
        {variant === 'loading' ? (
          <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
        ) : variant === 'error' ? (
          <AlertTriangle className="w-6 h-6" aria-hidden="true" />
        ) : (
          <Info className="w-6 h-6 text-[#0B66B2]" aria-hidden="true" />
        )}
      </div>
      <div className="space-y-1 max-w-lg mx-auto">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="text-xs leading-relaxed opacity-90">{description}</p>
      </div>
      {actionLabel && onAction && (
        <div>
          <button
            type="button"
            onClick={onAction}
            className="px-4 py-2 rounded-md text-xs font-bold text-white cursor-pointer transition-colors"
            style={{ backgroundColor: variant === 'error' ? '#991B1B' : 'var(--nx-accent, #0B66B2)' }}
          >
            {actionLabel}
          </button>
        </div>
      )}
    </div>
  );
};
