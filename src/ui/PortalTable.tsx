import React from 'react';

interface PortalTableProps {
  title?: string;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  dense?: boolean;
}

export const PortalTable: React.FC<PortalTableProps> = ({
  title,
  rightSlot,
  children,
  className = '',
  dense = false,
}) => {
  return (
    <div className={`border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white ${className}`.trim()}>
      {title && (
        <div
          className="px-4 py-2.5 text-white bg-brand flex flex-wrap items-center justify-between gap-2"
        >
          <span className="text-xs sm:text-sm font-bold uppercase tracking-wide">{title}</span>
          {rightSlot && <div className="flex items-center gap-2 text-xs">{rightSlot}</div>}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className={`nx-portal-table ${dense ? 'nx-portal-table-compact' : ''}`.trim()}>
          {children}
        </table>
      </div>
    </div>
  );
};
