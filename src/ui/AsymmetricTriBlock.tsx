import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight } from 'lucide-react';

export interface TriBlockItem {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image?: string | null;
  imageAlt?: string;
  ctaLabel?: string;
  onClick?: () => void;
}

interface AsymmetricTriBlockProps {
  title: string;
  subtitle?: string;
  items: [TriBlockItem, TriBlockItem, TriBlockItem];
  centeredHeader?: boolean;
  className?: string;
}

export const AsymmetricTriBlock: React.FC<AsymmetricTriBlockProps> = ({
  title,
  subtitle,
  items,
  centeredHeader = true,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [lead, topRight, bottomRight] = items;

  const revealProps = (delayIdx: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.15 },
          transition: { duration: 0.5, delay: delayIdx * 0.05, ease: [0.22, 1, 0.36, 1] as const },
        };

  const renderTile = (item: TriBlockItem, delayIdx: number, isLead: boolean) => {
    const hasPhoto = Boolean(item.image);
    return (
      <motion.article
        key={item.id}
        {...revealProps(delayIdx)}
        className={`relative rounded-[2px] border border-hairline overflow-hidden flex flex-col justify-end ${
          isLead ? 'min-h-[300px] lg:min-h-[380px]' : 'min-h-[180px]'
        } ${hasPhoto ? 'bg-[#0F172A] text-white' : 'bg-white text-[#0F172A]'}`}
      >
        {hasPhoto && (
          <>
            <img
              src={item.image as string}
              alt={item.imageAlt || item.title}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(15,23,42,0.22) 0%, rgba(15,23,42,0.78) 55%, rgba(15,23,42,0.95) 100%)',
              }}
              aria-hidden="true"
            />
          </>
        )}

        <div
          className={`relative z-10 p-5 sm:p-6 border-l-[4px] border-brand space-y-2 ${
            hasPhoto ? 'bg-transparent' : 'bg-white h-full flex flex-col justify-between'
          }`}
        >
          <div className="space-y-1.5">
            <span
              className={`inline-block text-[10px] font-extrabold uppercase tracking-[0.12em] ${
                hasPhoto ? '' : 'text-brand'
              }`}
              style={hasPhoto ? { color: 'var(--nx-hero-subtle, #BAE6FD)' } : undefined}
            >
              {item.eyebrow}
            </span>
            <h3
              className={`font-extrabold leading-snug ${
                isLead ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
              } ${hasPhoto ? 'text-white' : 'text-[#0F172A]'}`}
            >
              {item.title}
            </h3>
            <p
              className={`text-xs leading-relaxed ${
                hasPhoto ? 'text-white/90' : 'text-[#334155]'
              }`}
            >
              {item.description}
            </p>
          </div>

          {item.onClick && (
            <div className="pt-1">
              <button
                type="button"
                onClick={item.onClick}
                className={`inline-flex items-center gap-1.5 text-xs font-extrabold hover:underline cursor-pointer ${
                  hasPhoto ? 'text-white' : 'text-brand-deep'
                }`}
              >
                <span>{item.ctaLabel || 'Xem chi tiết'}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </motion.article>
    );
  };

  return (
    <section aria-label={title} className={`space-y-5 ${className}`}>
      <div
        className={`space-y-1.5 ${
          centeredHeader ? 'text-center max-w-4xl mx-auto' : ''
        }`}
      >
        <h2 className="text-lg sm:text-2xl font-extrabold tracking-tight text-brand-deep uppercase">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-6 flex flex-col">
          {renderTile(lead, 0, true)}
        </div>
        <div className="lg:col-span-6 grid grid-cols-1 gap-4">
          {renderTile(topRight, 1, false)}
          {renderTile(bottomRight, 2, false)}
        </div>
      </div>
    </section>
  );
};
