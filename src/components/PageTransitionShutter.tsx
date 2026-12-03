import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface PageTransitionShutterProps {
  isActive: boolean;
  targetLabel: string;
  onAnimationMidpoint?: () => void;
  onAnimationComplete?: () => void;
}

function isReducedMotionPreferred(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Editorial Top Hairline Progress Transition (2px bar + instant route swap + auto scroll-to-top)
 * Replaces the full-screen blocking shutter while preserving onAnimationMidpoint/Complete callbacks.
 */
export const PageTransitionShutter: React.FC<PageTransitionShutterProps> = ({
  isActive,
  onAnimationMidpoint,
  onAnimationComplete
}) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isActive) return;

    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (isReducedMotionPreferred()) {
      onAnimationMidpoint?.();
      onAnimationComplete?.();
      return;
    }

    setVisible(true);
    const swapTimer = window.setTimeout(() => {
      onAnimationMidpoint?.();
    }, 45);
    const doneTimer = window.setTimeout(() => {
      setVisible(false);
      onAnimationComplete?.();
    }, 220);

    return () => {
      window.clearTimeout(swapTimer);
      window.clearTimeout(doneTimer);
    };
  }, [isActive]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nx-route-hairline"
          aria-hidden="true"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: '0% 50%' }}
          className="fixed top-0 left-0 right-0 z-[9999999] h-[2px] bg-gradient-to-r from-[#2563EB] via-[#60A5FA] to-[#D98A2B] pointer-events-none"
        />
      )}
    </AnimatePresence>
  );
};
