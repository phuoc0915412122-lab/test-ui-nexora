import React from 'react';

interface PortalTableProps {
  title?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const PortalTable: React.FC<PortalTableProps> = ({
  title,
  rightSlot,
  children,
  className = '',
}) => {
  return (
    <div className={`border border-[#B8C4D0] rounded-lg overflow-hidden bg-white ${className}`.trim()}>
      {title && (
        <div
          className="px-4 py-2.5 text-white flex flex-wrap items-center justify-between gap-2"
          style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
        >
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">{title}</span>
          {rightSlot && <div className="flex items-center gap-2 text-xs">{rightSlot}</div>}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="nx-portal-table">{children}</table>
      </div>
    </div>
  );
};
