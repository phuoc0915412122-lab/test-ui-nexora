import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export interface ExpandableTextProps {
  text?: string | null;
  maxLines?: 2 | 3;
  charThreshold?: number;
  className?: string;
  buttonClassName?: string;
  expandLabel?: string;
  collapseLabel?: string;
}

export const ExpandableText: React.FC<ExpandableTextProps> = ({
  text,
  maxLines = 2,
  charThreshold = 140,
  className = '',
  buttonClassName = '',
  expandLabel = 'Xem thêm',
  collapseLabel = 'Thu gọn',
}) => {
  const { isLightSurface, accentColor } = useTheme();
  const [expanded, setExpanded] = useState(false);
  const [hasVisualOverflow, setHasVisualOverflow] = useState(false);
  const textRef = useRef<HTMLParagraphElement>(null);

  const normalizedText = String(text || '').trim();
  const exceedsCharThreshold = normalizedText.length > charThreshold;

  useEffect(() => {
    setExpanded(false);
  }, [normalizedText]);

  useEffect(() => {
    if (expanded || exceedsCharThreshold) return;
    const el = textRef.current;
    if (!el) return;

    const checkOverflow = () => {
      if (!textRef.current) return;
      setHasVisualOverflow(textRef.current.scrollHeight - textRef.current.clientHeight > 2);
    };

    checkOverflow();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(checkOverflow);
    ro.observe(el);
    return () => ro.disconnect();
  }, [normalizedText, maxLines, expanded, exceedsCharThreshold]);

  if (!normalizedText) return null;

  const canToggle = exceedsCharThreshold || hasVisualOverflow || expanded;
  const clampClass = expanded ? '' : maxLines === 3 ? 'line-clamp-3' : 'line-clamp-2';

  return (
    <div className="space-y-1">
      <p ref={textRef} className={`${clampClass} ${className}`.trim()}>
        {normalizedText}
      </p>
      {canToggle && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          aria-expanded={expanded}
          style={isLightSurface ? { color: accentColor } : undefined}
          className={`inline-flex items-center gap-0.5 text-[11px] font-sans font-semibold hover:underline cursor-pointer select-none ${
            isLightSurface ? '' : 'text-blue-400 hover:text-blue-300'
          } ${buttonClassName}`.trim()}
        >
          <span>{expanded ? collapseLabel : expandLabel}</span>
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      )}
    </div>
  );
};
