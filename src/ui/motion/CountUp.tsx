import React from 'react';

interface CountUpProps {
  value: number;
  duration?: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  locale?: string;
}

/**
 * Institutional KPI numeric renderer: displays exact audited target immediately
 * with zero transient miscounts (27/28/65/1.030+) and zero layout jitter.
 */
export const CountUp: React.FC<CountUpProps> = ({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
  locale = 'vi-VN',
}) => {
  const formatted = value.toLocaleString(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
