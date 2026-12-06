import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

export interface ShowcaseCardItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  metricLabel?: string;
  ctaLabel?: string;
  onClick?: () => void;
}

interface ThreeCardShowcaseProps {
  title: string;
  subtitle?: string;
  cards: ShowcaseCardItem[];
  centeredHeader?: boolean;
  className?: string;
}

export const ThreeCardShowcase: React.FC<ThreeCardShowcaseProps> = ({
  title,
  subtitle,
  cards,
  centeredHeader = true,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(Math.min(1, Math.max(0, cards.length - 1)));

  if (!cards || cards.length === 0) return null;

  const total = cards.length;
  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <section
      aria-label={title}
      onKeyDown={handleKeyDown}
      className={`space-y-5 ${className}`}
    >
      <div
        className={`flex flex-col gap-3 ${
          centeredHeader ? 'items-center text-center max-w-4xl mx-auto' : 'sm:flex-row sm:items-end justify-between'
        }`}
      >
        <div className="space-y-1.5">
          <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-brand-deep uppercase">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Thẻ trước"
            className="w-8 h-8 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-surface-tint text-brand-deep inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <span className="font-mono text-[11px] font-bold text-[#475569] tabular-nums px-1">
            0{activeIndex + 1} / 0{total}
          </span>
          <button
            type="button"
            onClick={goNext}
            aria-label="Thẻ tiếp theo"
            className="w-8 h-8 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-surface-tint text-brand-deep inline-flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {cards.map((card, idx) => {
          const isActive = idx === activeIndex;
          return (
            <motion.div
              key={card.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.45,
                delay: prefersReducedMotion ? 0 : idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex"
            >
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        scale: isActive ? 1.015 : 0.99,
                      }
                }
                transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                className={`relative w-full rounded-[2px] border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isActive
                    ? 'border-brand bg-surface-tint border-t-[3px] border-t-brand'
                    : 'border-hairline bg-white hover:border-[#94A3B8]'
                }`}
              >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[10.5px] font-extrabold uppercase tracking-[0.1em] ${
                      isActive ? 'text-brand' : 'text-[#475569]'
                    }`}
                  >
                    {card.eyebrow}
                  </span>
                  {card.metricLabel && (
                    <span
                      className={`px-2 py-0.5 rounded-[2px] font-mono text-[10.5px] font-bold tabular-nums ${
                        isActive
                          ? 'bg-brand-deep text-white'
                          : 'bg-[#F1F5F9] text-[#0F172A] border border-[#CBD5E1]'
                      }`}
                    >
                      {card.metricLabel}
                    </span>
                  )}
                </div>

                <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                  {card.title}
                </h3>

                <p className="text-xs text-[#334155] leading-relaxed">
                  {card.description}
                </p>
              </div>

              {card.onClick && (
                <div className="pt-2 border-t border-hairline">
                  <button
                    type="button"
                    onClick={card.onClick}
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-deep hover:underline cursor-pointer"
                  >
                    <span>{card.ctaLabel || 'Khám phá ngay'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
