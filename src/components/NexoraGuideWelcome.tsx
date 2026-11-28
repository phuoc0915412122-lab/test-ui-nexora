import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, ArrowRight, Compass, CheckCircle2, MessageSquare, Sparkles } from 'lucide-react';
import { sfx } from '../services/soundEffects';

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
}

export const NexoraGuideWelcome: React.FC<NexoraGuideWelcomeProps> = ({
  onExploreMajors,
  onTakeTest,
  onOpenAIChat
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

  // Step 1: Xin chào
  // Step 2: Bạn đã xác định ngành nghề chưa?
  // Step 3: Chưa xác định -> Cười và động viên làm trắc nghiệm thế mạnh
  // Step 4: Đã xác định -> Cười và chuyển đến tra cứu tổ hợp
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [typedText, setTypedText] = useState('');

  // Floating guide cheerful chat popup state
  const [isGuideChatPopupOpen, setIsGuideChatPopupOpen] = useState(false);
  const popupTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Audio ref for custom voice MP3
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fullTextStep1 = "Xin chào bạn! Mình là hướng dẫn viên của Nexora. Rất vui được đồng hành cùng bạn trên con đường chọn ngành và chọn trường đại học.";
  const fullTextStep2 = "Bạn đã xác định được ngành nghề phù hợp với mình chưa nè?";
  const fullTextStep3 = "Không sao, tôi sẽ giúp bạn! Trước hết hãy trả lời vài câu hỏi dưới đây để tôi xác định được thế mạnh của bạn nhé.";
  const fullTextStep4 = "Tuyệt vời! Hãy cùng mình tra cứu tổ hợp môn, điểm chuẩn và xây dựng chiến lược nguyện vọng tối ưu nhé!";

  // Stop current audio playback
  const stopAudio = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  }, []);

  // Play custom voice MP3 for a given step
  const playVoice = useCallback((stepNum: number) => {
    if (isMuted || typeof window === 'undefined') return;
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
  }, [isMuted, stopAudio]);

  // Typewriter effect like Visual Novel
  useEffect(() => {
    if (hasEntered) return;
    const targetText = step === 2 ? fullTextStep2
      : step === 3 ? fullTextStep3
      : step === 4 ? fullTextStep4
      : fullTextStep1;

    setTypedText('');
    let idx = 0;

    const interval = setInterval(() => {
      idx++;
      setTypedText(targetText.slice(0, idx));
      if (idx >= targetText.length) {
        clearInterval(interval);
      }
    }, 22);

    const voiceTimer = setTimeout(() => {
      playVoice(step);
    }, 300);

    return () => {
      clearInterval(interval);
      clearTimeout(voiceTimer);
      stopAudio();
    };
  }, [step, hasEntered, isMuted]);

  const handleFinishIntro = (action?: 'test' | 'explore') => {
    try {
      window.localStorage.setItem('nexora_guide_completed', 'true');
      sessionStorage.setItem('nexora_visual_novel_entered', 'true');
      sfx.playUiClick();
    } catch {}
    stopAudio();
    setHasEntered(true);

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

  // If already entered, render small discrete floating button and temporary cheerful popup
  if (hasEntered) {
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

  // Always use crisp verified sprite across all Prologue steps
  const currentSprite = "/texture/guide_roamie_icon.png?v=9";

  // Visual Novel Fullscreen Screen Mode (Like 'The Nonexistence of You and Me')
  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex flex-col justify-between items-center bg-[#05070B] overflow-hidden select-none">
        {/* Subtle background ambient glow */}
        <div className="absolute inset-0 bg-radial from-cyan-950/25 via-[#05070B]/90 to-[#05070B] pointer-events-none" />

        {/* Top Control Bar: Discrete & Clean */}
        <header className="relative z-10 w-full max-w-4xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span className="tracking-wider uppercase font-semibold text-cyan-300">Nexora Prologue</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setIsMuted(!isMuted);
                if (!isMuted) {
                  stopAudio();
                }
              }}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-cyan-300 border border-white/10 transition-colors cursor-pointer"
              title={isMuted ? 'Bật giọng nói' : 'Tắt giọng nói'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-cyan-400" />}
            </button>

            <button
              type="button"
              onClick={() => handleFinishIntro()}
              className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 text-xs font-mono transition-colors cursor-pointer"
            >
              Bỏ qua &rarr;
            </button>
          </div>
        </header>

        {/* Center: Cutout Transparent Character Sprite */}
        <main className="relative z-10 flex-1 flex items-end justify-center w-full max-w-3xl pb-2">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 35, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', damping: 20, stiffness: 200 }}
            className="relative flex items-end justify-center drop-shadow-[0_15px_30px_rgba(0,240,255,0.18)]"
          >
            <img
              src={currentSprite}
              alt="Nexora Guide"
              className="max-h-[46vh] sm:max-h-[52vh] object-contain pointer-events-none transition-all duration-300 filter drop-shadow-[0_0_25px_rgba(251,146,60,0.3)] drop-shadow-[0_0_10px_rgba(56,189,248,0.25)]"
            />
          </motion.div>
        </main>

        {/* Bottom: Visual Novel Dialogue & Choice Box */}
        <footer className="relative z-20 w-full max-w-3xl px-4 sm:px-6 pb-6">
          <div className="relative rounded-2xl bg-[#090D15]/95 border border-cyan-500/40 shadow-2xl shadow-black/90 p-5 sm:p-6 backdrop-blur-2xl">
            {/* Character Name Tag */}
            <div className="absolute -top-3 left-6 px-3 py-0.5 rounded-md bg-cyan-500 text-slate-950 font-mono text-[11px] font-black uppercase tracking-wider shadow-md shadow-cyan-500/30">
              Hướng Dẫn Viên
            </div>

            {/* Dialogue Text with Typing Cursor */}
            <div className="min-h-[56px] text-sm sm:text-base text-slate-100 font-sans leading-relaxed tracking-wide pt-1">
              <span>{typedText}</span>
              <span className="inline-block w-1.5 h-4 ml-1 bg-cyan-400 animate-pulse align-middle" />
            </div>

            {/* Interaction Options */}
            <div className="pt-4 border-t border-slate-800/80 mt-3 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              {step === 1 && (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleFinishIntro('test')}
                    className="w-full px-4 py-3 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 text-left transition-all flex items-center justify-between cursor-pointer group hover:border-cyan-400"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-cyan-400 group-hover:rotate-45 transition-transform" />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-cyan-300">
                          Chưa xác định ngành
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Làm trắc nghiệm thế mạnh Holland RIASEC
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleFinishIntro('explore')}
                    className="w-full px-4 py-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 text-left transition-all flex items-center justify-between cursor-pointer group hover:border-emerald-400"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                          Đã có định hướng ngành
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Vào tra cứu tổ hợp môn &amp; điểm chuẩn
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.playUiClick();
                      setStep(3); // Transition to "Không sao tôi sẽ giúp bạn..." with smiling sprite
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/40 text-left transition-all flex items-center justify-between cursor-pointer group hover:border-cyan-400"
                  >
                    <div className="flex items-center gap-2.5">
                      <Compass className="w-4 h-4 text-cyan-400 group-hover:rotate-45 transition-transform" />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-cyan-300">
                          Chưa, mình đang phân vân
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Cần hướng dẫn viên hỗ trợ định vị thế mạnh
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      sfx.playUiClick();
                      setStep(4); // Transition to "Tuyệt vời..." with smiling sprite
                    }}
                    className="w-full px-4 py-3 rounded-xl bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-500/40 text-left transition-all flex items-center justify-between cursor-pointer group hover:border-emerald-400"
                  >
                    <div className="flex items-center gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <div>
                        <div className="text-xs font-bold text-white group-hover:text-emerald-300">
                          Có, đã có định hướng rồi
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Vào tra cứu tổ hợp môn & điểm chuẩn
                        </div>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}

              {step === 3 && (
                <div className="w-full flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => handleFinishIntro('test')}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs sm:text-sm font-mono transition-all shadow-xl shadow-cyan-500/30 flex items-center justify-center gap-2.5 cursor-pointer group"
                  >
                    <Compass className="w-4 h-4 text-slate-950 group-hover:rotate-45 transition-transform" />
                    <span>Bắt đầu làm trắc nghiệm thế mạnh (Holland RIASEC)</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}

              {step === 4 && (
                <div className="w-full flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => handleFinishIntro('explore')}
                    className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-slate-950 font-bold text-xs sm:text-sm font-mono transition-all shadow-xl shadow-emerald-500/30 flex items-center justify-center gap-2.5 cursor-pointer group"
                  >
                    <CheckCircle2 className="w-4 h-4 text-slate-950" />
                    <span>Vào tra cứu tổ hợp &amp; chiến lược tuyển sinh</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </footer>
      </div>
    </AnimatePresence>
  );
};
