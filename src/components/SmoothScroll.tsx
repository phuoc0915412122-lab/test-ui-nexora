import React, { useEffect } from 'react';

interface SmoothScrollProps {
  children: React.ReactNode;
}

/**
 * Native Scroll Provider (replaces Lenis wheel-hijacking that locked wheel input
 * on dynamic height changes, nested overflow panels, and high-DPI mice).
 * Guarantees instant, uninterrupted mouse-wheel and trackpad scrolling while
 * clearing any stale Lenis classes/hooks.
 */
export const SmoothScroll: React.FC<SmoothScrollProps> = ({ children }) => {
  useEffect(() => {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      root.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped', 'lenis-scrolling');
      document.body?.classList.remove('lenis', 'lenis-smooth', 'lenis-stopped', 'lenis-scrolling');
      root.style.overflowY = '';
      if (document.body) {
        document.body.style.overflowY = '';
      }
    }
    if (typeof window !== 'undefined' && (window as any).__lenis) {
      try {
        (window as any).__lenis?.destroy?.();
      } catch {}
      delete (window as any).__lenis;
    }
  }, []);

  return <>{children}</>;
};
