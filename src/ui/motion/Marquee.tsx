import React from 'react';

interface MarqueeProps {
  items: string[];
  speedSeconds?: number;
  className?: string;
  itemClassName?: string;
  separator?: React.ReactNode;
  reverse?: boolean;
}

/**
 * CSS-only infinite horizontal ticker. The item list is rendered twice so the
 * loop is seamless; the duplicate copy is hidden from assistive tech.
 */
export const Marquee: React.FC<MarqueeProps> = ({
  items,
  speedSeconds = 42,
  className = '',
  itemClassName = '',
  separator = <span className="text-brand-tint">/</span>,
  reverse = false,
}) => {
  if (items.length === 0) return null;

  const renderRow = (hidden: boolean) => (
    <div
      className="flex shrink-0 items-center gap-6 pr-6"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, index) => (
        <React.Fragment key={`${item}-${index}`}>
          <span className={`whitespace-nowrap ${itemClassName}`}>{item}</span>
          {separator}
        </React.Fragment>
      ))}
    </div>
  );

  return (
    <div className={`relative overflow-hidden ${className}`.trim()}>
      <div
        className={`nx-marquee-track flex w-max ${reverse ? 'nx-marquee-reverse' : ''}`.trim()}
        style={{ animationDuration: `${speedSeconds}s` }}
      >
        {renderRow(false)}
        {renderRow(true)}
      </div>
    </div>
  );
};
