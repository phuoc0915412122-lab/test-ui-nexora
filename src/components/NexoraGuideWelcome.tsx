import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, MessageSquare, Sparkles } from 'lucide-react';
import { sfx } from '../services/soundEffects';
import { NexoraPrologueShowreel } from './NexoraPrologueShowreel';

// MP3 voice file mapping for each dialogue step
const VOICE_FILES: Record<number, string> = {
  1: '/audio/guide_step1.mp3',
  2: '/audio/guide_step2.mp3',
  3: '/audio/guide_step3.mp3',
  4: '/audio/guide_step4.mp3',
};

interface NexoraGuideWelcomeProps {
  onExploreMajors?: () => void;
  onTakeTest?: () => void;
  onOpenAIChat?: (prompt?: string) => void;
  forceShowIntro?: boolean;
  onIntroClose?: () => void;
}

export const NexoraGuideWelcome: React.FC<NexoraGuideWelcomeProps> = ({
  onExploreMajors,
  onTakeTest,
  onOpenAIChat,
  forceShowIntro = false,
  onIntroClose
}) => {
  // Persist guide prologue state in localStorage & skip when landing on deep-linked routes
  const [hasEntered, setHasEntered] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const deepLinked = window.location.hash.length > 2;
      const enteredBefore =
        window.localStorage.getItem('nexora_guide_completed') === 'true' ||
        window.sessionStorage.getItem('nexora_visual_novel_entered') === 'true';
      return deepLinked || enteredBefore;
    } catch {
      return false;
    }
  });

  // Floating guide cheerful chat popup state
  const [isGuideChatPopupOpen, setIsGuideChatPopupOpen] = useState(false);
  const popupTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio ref for custom voice MP3 (floating guide popup)
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Stop current audio playback
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  // Play custom voice MP3 for floating guide popup
  const playVoice = useCallback((stepNum: number) => {
    if (typeof window === 'undefined') return;
    stopAudio();
    const src = VOICE_FILES[stepNum];
    if (!src) return;
    try {
      const audio = new Audio(src);
      audio.volume = 0.30;
      audioRef.current = audio;
      audio.play().catch(e => console.warn('Voice MP3 playback error:', e));
    } catch (e) {
      console.warn('Voice MP3 error:', e);
    }
  }, [stopAudio]);

  const handleFinishIntro = (action?: 'test' | 'explore') => {
    try {
      window.localStorage.setItem('nexora_guide_completed', 'true');
      sessionStorage.setItem('nexora_visual_novel_entered', 'true');
      sfx.playUiClick();
    } catch {}
    stopAudio();
    setHasEntered(true);
    onIntroClose?.();

    // Dispatch global event to sync Scientific4TabPortal
    if (action) {
      window.dispatchEvent(new CustomEvent('nexora_guide_select', { detail: { action } }));
    }

    if (action === 'test' && onTakeTest) {
      onTakeTest();
    } else if (action === 'explore' && onExploreMajors) {
      onExploreMajors();
    }
  };

  // Triggered when user clicks floating Guide button on bottom-right:
  // "sau khi bấm vào hướng dẫn viên hiện ra với ảnh chào, vui mừng, rồi hỏi xem bạn cần giúp gì hãy chat với tôi nhé sau đó là biến mất và bảng tham vấn hiện ra"
  const handleFloatingGuideClick = () => {
    sfx.playUiClick();
    setIsGuideChatPopupOpen(true);
    // Play a short cheerful voice clip (reuse step 2 as it's the shortest)
    playVoice(2);

    if (popupTimerRef.current) clearTimeout(popupTimerRef.current);

    // Smoothly transition to AICareerCopilot after 1.8 seconds
    popupTimerRef.current = setTimeout(() => {
      setIsGuideChatPopupOpen(false);
      if (onOpenAIChat) {
        onOpenAIChat();
      }
    }, 1800);
  };

  const handlePopupImmediateOpenChat = () => {
    if (popupTimerRef.current) clearTimeout(popupTimerRef.current);
    setIsGuideChatPopupOpen(false);
    if (onOpenAIChat) {
      onOpenAIChat();
    }
  };

  // If already entered AND not explicitly re-triggered, render floating button and greeting popup
  if (hasEntered && !forceShowIntro) {
    return (
      <>
        {/* Floating Guide Button (compact on mobile to avoid covering table action buttons) */}
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          onClick={handleFloatingGuideClick}
          className="fixed bottom-2 right-2 sm:bottom-3 sm:right-3 z-40 p-1 sm:pr-3 rounded-full bg-[#0D121D]/90 border border-cyan-500/40 shadow-lg shadow-cyan-950/50 hover:border-cyan-400 hover:scale-105 transition-all flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-mono text-cyan-300 backdrop-blur-md cursor-pointer group"
          title="Bấm để được Hướng dẫn viên tham vấn"
        >
          <div className="relative">
            <img
              src="/texture/guide_roamie_icon.png?v=9"
              alt="Roamie Guide"
              className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover drop-shadow-[0_0_8px_rgba(40,196,184,0.6)] group-hover:scale-110 transition-transform"
            />
            <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <span className="hidden sm:inline font-semibold text-slate-200 group-hover:text-cyan-300 transition-colors">
            Hướng dẫn viên
          </span>
        </motion.button>

        {/* Cheerful Guide Greeting Popup (Disappears after 1.8s and opens AI Chat) */}
        <AnimatePresence>
          {isGuideChatPopupOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              transition={{ type: 'spring', damping: 22, stiffness: 280 }}
              onClick={handlePopupImmediateOpenChat}
              className="fixed bottom-20 right-5 z-50 max-w-sm rounded-2xl bg-[#090D15]/95 border border-cyan-400/60 shadow-2xl shadow-cyan-950/80 p-4 backdrop-blur-2xl cursor-pointer group hover:border-cyan-300"
            >
              <div className="flex items-center gap-3.5">
                <div className="relative shrink-0">
                  <img
                    src="/texture/guide_roamie_icon.png?v=9"
                    alt="Roamie Guide"
                    className="w-14 h-14 rounded-2xl object-cover filter drop-shadow-[0_0_14px_rgba(40,196,184,0.6)] animate-bounce"
                    style={{ animationDuration: '2s' }}
                  />
                  <div className="absolute -bottom-1 -right-1 px-1 py-0.2 rounded bg-cyan-500 text-[9px] font-bold text-slate-950 uppercase font-mono">
                    AI
                  </div>
                </div>
                <div className="flex-1">
                  <div className="text-[11px] font-mono font-semibold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 text-cyan-300" />
                    <span>Nexora Guide</span>
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5 leading-snug">
                    Bạn cần giúp gì, hãy chat với tôi nhé!
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                    <MessageSquare className="w-3 h-3 text-cyan-400" />
                    <span>Đang mở bảng tham vấn tuyển sinh...</span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </>
    );
  }

  // Fullscreen Deterministic 15-Second Motion Design Showreel Prologue
  return (
    <NexoraPrologueShowreel
      onSelectPathway={(action) => handleFinishIntro(action)}
      onSkip={() => handleFinishIntro()}
    />
  );
};
