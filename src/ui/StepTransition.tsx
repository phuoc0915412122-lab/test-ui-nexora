import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition, Variants } from 'motion/react';

interface StepTransitionProps {
  /** Khoá của bước hiện tại — đổi khoá là đổi panel được mount. */
  stepId: string;
  /** 1 = đi tới (vào từ phải), -1 = quay lại (vào từ trái). */
  direction: 1 | -1;
  children: React.ReactNode;
  className?: string;
}

/**
 * Chuyển bước kiểu trượt ngang: bước cũ rời khỏi layout (popLayout) để bước mới
 * vào đồng thời, nên không có khoảng trắng và chiều cao bám theo bước mới.
 */
export const StepTransition: React.FC<StepTransitionProps> = ({
  stepId,
  direction,
  children,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  // Variants nhận `custom` để panel đang thoát dùng hướng của lần chuyển mới nhất,
  // không bị kẹt hướng của lần nó được mount.
  const variants: Variants = prefersReducedMotion
    ? {
        enter: { opacity: 0 },
        center: { opacity: 1 },
        exit: { opacity: 0, pointerEvents: 'none', transition: { duration: 0.1 } },
      }
    : {
        enter: (dir: number) => ({ opacity: 0, x: dir * 36, scale: 0.995 }),
        center: {
          opacity: 1,
          x: 0,
          scale: 1,
          transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
        },
        exit: (dir: number) => ({
          opacity: 0,
          x: dir * -28,
          scale: 0.995,
          // Panel đang rời vẫn nằm trên (absolute) trong 180ms — chặn nó nuốt click.
          pointerEvents: 'none',
          transition: { duration: 0.18, ease: 'easeIn' },
        }),
      };

  const transition: Transition = prefersReducedMotion ? { duration: 0.1 } : { duration: 0.24 };

  return (
    <div className={`relative overflow-hidden ${className}`.trim()}>
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        <motion.div
          key={stepId}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={transition}
          className="nx-step-stagger space-y-6"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
