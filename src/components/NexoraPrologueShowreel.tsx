import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Volume2, VolumeX, RotateCcw, Repeat, Play, Pause, ArrowRight } from 'lucide-react';
import {
  renderNexoraShowreelFrame,
  SHOWREEL_DURATION_SEC,
  STAGE_W,
  STAGE_H,
  type ShowreelRenderMode
} from '../services/nexoraShowreelRenderer';
import {
  ShowreelLiveAudioController,
  exportShowreelWavBlob,
  BEAT_SECONDS
} from '../services/showreelAudioEngine';

declare global {
  interface Window {
    seek?: (t: number, modeOverride?: ShowreelRenderMode) => void;
    exportNexoraShowreelAudio?: () => Promise<Blob>;
  }
}

interface NexoraPrologueShowreelProps {
  onSelectPathway: (action: 'test' | 'explore') => void;
  onSkip: () => void;
  initialLoopMode?: boolean;
}

export const NexoraPrologueShowreel: React.FC<NexoraPrologueShowreelProps> = ({
  onSelectPathway,
  onSkip,
  initialLoopMode = false
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioRef = useRef<ShowreelLiveAudioController | null>(null);

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [loopMode, setLoopMode] = useState<boolean>(initialLoopMode);
  const [isAudioEnabled, setIsAudioEnabled] = useState<boolean>(false); // Muted by default
  const [currentTime, setCurrentTime] = useState<number>(0);

  const timeRef = useRef<number>(0);
  const lastFrameMsRef = useRef<number | null>(null);
  const isPlayingRef = useRef<boolean>(true);
  const loopModeRef = useRef<boolean>(initialLoopMode);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    loopModeRef.current = loopMode;
  }, [loopMode]);

  const drawAtTime = useCallback((t: number, modeOverride?: ShowreelRenderMode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const activeMode: ShowreelRenderMode = modeOverride ?? (loopModeRef.current ? 'loop' : 'interactive');
    renderNexoraShowreelFrame(ctx, t, activeMode);
  }, []);

  // Expose deterministic window.seek(t) + window.exportNexoraShowreelAudio
  useEffect(() => {
    window.seek = (t: number, modeOverride?: ShowreelRenderMode) => {
      const clamped = Math.max(0, Math.min(SHOWREEL_DURATION_SEC, Number(t) || 0));
      // Deterministic seek pauses rAF playback so frame inspection is exact
      isPlayingRef.current = false;
      setIsPlaying(false);
      lastFrameMsRef.current = null;
      timeRef.current = clamped;
      setCurrentTime(clamped);
      drawAtTime(clamped, modeOverride);
    };
    window.exportNexoraShowreelAudio = () => exportShowreelWavBlob();

    return () => {
      delete window.seek;
      delete window.exportNexoraShowreelAudio;
    };
  }, [drawAtTime]);

  // Single requestAnimationFrame clock feeding seek(t)
  useEffect(() => {
    const tick = (nowMs: number) => {
      if (isPlayingRef.current) {
        if (lastFrameMsRef.current !== null) {
          const dt = Math.min(0.05, Math.max(0, (nowMs - lastFrameMsRef.current) / 1000));
          let nextT = timeRef.current + dt;

          if (loopModeRef.current) {
            if (nextT >= SHOWREEL_DURATION_SEC) {
              nextT = nextT % SHOWREEL_DURATION_SEC;
            }
          } else if (nextT >= SHOWREEL_DURATION_SEC) {
            nextT = SHOWREEL_DURATION_SEC;
            isPlayingRef.current = false;
            setIsPlaying(false);
            if (audioRef.current) {
              audioRef.current.stop();
            }
          }

          timeRef.current = nextT;
          setCurrentTime(nextT);
          if (audioRef.current && isPlayingRef.current) {
            audioRef.current.syncToTime(nextT);
          }
        }
        lastFrameMsRef.current = nowMs;
      } else {
        lastFrameMsRef.current = null;
      }

      drawAtTime(timeRef.current);
      rafRef.current = window.requestAnimationFrame(tick);
    };

    // Draw t=0 immediately before first rAF tick
    drawAtTime(timeRef.current);
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (audioRef.current) {
        audioRef.current.stop();
        audioRef.current = null;
      }
    };
  }, [drawAtTime]);

  const handleToggleAudio = () => {
    const nextEnabled = !isAudioEnabled;
    setIsAudioEnabled(nextEnabled);
    if (nextEnabled) {
      if (!audioRef.current) {
        audioRef.current = new ShowreelLiveAudioController();
      }
      audioRef.current.start(timeRef.current);
    } else if (audioRef.current) {
      audioRef.current.stop();
    }
  };

  const handleReplay = () => {
    timeRef.current = 0;
    setCurrentTime(0);
    lastFrameMsRef.current = null;
    isPlayingRef.current = true;
    setIsPlaying(true);
    drawAtTime(0);
    if (isAudioEnabled) {
      if (!audioRef.current) audioRef.current = new ShowreelLiveAudioController();
      audioRef.current.start(0);
    }
  };

  const handleTogglePlayPause = () => {
    if (!isPlayingRef.current && timeRef.current >= SHOWREEL_DURATION_SEC && !loopModeRef.current) {
      handleReplay();
      return;
    }
    const nextPlay = !isPlayingRef.current;
    isPlayingRef.current = nextPlay;
    setIsPlaying(nextPlay);
    lastFrameMsRef.current = null;
    if (nextPlay && isAudioEnabled) {
      if (!audioRef.current) audioRef.current = new ShowreelLiveAudioController();
      audioRef.current.start(timeRef.current);
    } else if (!nextPlay && audioRef.current) {
      audioRef.current.stop();
    }
  };

  const handleScrub = (nextT: number) => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    lastFrameMsRef.current = null;
    timeRef.current = nextT;
    setCurrentTime(nextT);
    drawAtTime(nextT);
    if (audioRef.current) {
      audioRef.current.stop();
    }
  };

  const currentBeat = Math.min(30, Math.floor(currentTime / BEAT_SECONDS) + 1);
  // Clickable pathway hotspots are enabled from Bar 6 (10.0s+) in interactive mode so user never waits
  const showInteractivePathways = !loopMode && currentTime >= 10.2;

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#070B14] text-[#F8FAFC] flex flex-col justify-between select-none overflow-hidden"
      style={{ fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif" }}
    >
      {/* Top Control Chrome */}
      <header className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-block w-2 h-2 bg-[#06B6D4]" />
          <span className="text-xs font-semibold tracking-wider uppercase text-[#F8FAFC]">
            NEXORA PROLOGUE
          </span>
          <span
            className="text-xs font-semibold text-[#06B6D4] hidden sm:inline"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {currentTime.toFixed(1)}s / 15.0s · BEAT {String(currentBeat).padStart(2, '0')}/30
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTogglePlayPause}
            className="px-2.5 py-1.5 rounded-lg border border-[#1E293B] bg-[#0C1322] hover:border-[#06B6D4] text-xs font-medium text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer"
            title={isPlaying ? 'Tạm dừng' : 'Phát tiếp'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 text-[#06B6D4]" /> : <Play className="w-3.5 h-3.5 text-[#06B6D4]" />}
            <span className="hidden md:inline">{isPlaying ? 'Tạm dừng' : 'Phát'}</span>
          </button>

          <button
            type="button"
            onClick={handleReplay}
            className="px-2.5 py-1.5 rounded-lg border border-[#1E293B] bg-[#0C1322] hover:border-[#06B6D4] text-xs font-medium text-[#F8FAFC] flex items-center gap-1.5 cursor-pointer"
            title="Xem lại từ 0.0s"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="hidden sm:inline">Xem lại</span>
          </button>

          <button
            type="button"
            aria-pressed={loopMode}
            onClick={() => {
              const next = !loopMode;
              loopModeRef.current = next;
              setLoopMode(next);
              drawAtTime(timeRef.current, next ? 'loop' : 'interactive');
            }}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              loopMode
                ? 'border-[#06B6D4] bg-[#06B6D4]/15 text-[#06B6D4]'
                : 'border-[#1E293B] bg-[#0C1322] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title="Bật/tắt lặp 15 giây khép kín"
          >
            <Repeat className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{loopMode ? 'Lặp 15s' : 'Vào trang'}</span>
          </button>

          <button
            type="button"
            aria-pressed={isAudioEnabled}
            onClick={handleToggleAudio}
            className={`px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 cursor-pointer ${
              isAudioEnabled
                ? 'border-[#10B981] bg-[#10B981]/15 text-[#10B981]'
                : 'border-[#1E293B] bg-[#0C1322] text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
            title={isAudioEnabled ? 'Tắt nhạc nền 120 BPM' : 'Bật nhạc nền 120 BPM'}
          >
            {isAudioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isAudioEnabled ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (audioRef.current) audioRef.current.stop();
              onSkip();
            }}
            className="px-3 py-1.5 rounded-lg border border-[#334155] bg-[#1E293B] hover:border-[#F8FAFC] text-xs font-semibold text-[#F8FAFC] flex items-center gap-1 cursor-pointer"
          >
            <span>Bỏ qua</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Center 16:9 Scaled Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center w-full px-2 sm:px-6 overflow-hidden">
        <div
          className="relative w-full max-w-[1600px] aspect-video max-h-[82vh]"
          style={{ aspectRatio: '16 / 9' }}
        >
          <canvas
            ref={canvasRef}
            width={STAGE_W}
            height={STAGE_H}
            className="w-full h-full block object-contain rounded-lg"
          />

          {/* Interactive Hit Targets aligned over the twin rendered pathway cards (Bar 6 -> End) */}
          {showInteractivePathways && (
            <div className="absolute inset-0 pointer-events-none">
              <button
                type="button"
                aria-label="Chưa xác định ngành — Trắc nghiệm Holland RIASEC"
                onClick={() => {
                  if (audioRef.current) audioRef.current.stop();
                  onSelectPathway('test');
                }}
                style={{
                  left: '8.33%',
                  top: currentTime >= 14.0 ? '31.9%' : '20.3%',
                  width: '40.62%',
                  height: currentTime >= 14.0 ? '51.8%' : '62.9%'
                }}
                className="pointer-events-auto absolute rounded-2xl border-2 border-transparent hover:border-[#06B6D4] focus-visible:border-[#06B6D4] focus:outline-none cursor-pointer bg-transparent"
              />
              <button
                type="button"
                aria-label="Đã có định hướng ngành — Tra cứu tổ hợp môn và điểm chuẩn"
                onClick={() => {
                  if (audioRef.current) audioRef.current.stop();
                  onSelectPathway('explore');
                }}
                style={{
                  left: '51.04%',
                  top: currentTime >= 14.0 ? '31.9%' : '20.3%',
                  width: '40.62%',
                  height: currentTime >= 14.0 ? '51.8%' : '62.9%'
                }}
                className="pointer-events-auto absolute rounded-2xl border-2 border-transparent hover:border-[#10B981] focus-visible:border-[#10B981] focus:outline-none cursor-pointer bg-transparent"
              />
            </div>
          )}
        </div>
      </main>

      {/* Bottom Precision Timeline Scrubber & Quick Actions */}
      <footer className="relative z-20 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-4 pt-2 flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[220px] flex items-center gap-3">
          <input
            type="range"
            min={0}
            max={SHOWREEL_DURATION_SEC}
            step={0.05}
            value={currentTime}
            aria-label="Timeline 15 giây"
            onChange={(e) => handleScrub(parseFloat(e.target.value))}
            className="w-full accent-[#06B6D4] cursor-pointer h-1.5 bg-[#1E293B] rounded-lg"
          />
          <span
            className="text-xs font-semibold text-[#94A3B8] shrink-0 w-14 text-right"
            style={{ fontVariantNumeric: 'tabular-nums' }}
          >
            {currentTime.toFixed(2)}s
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (audioRef.current) audioRef.current.stop();
              onSelectPathway('test');
            }}
            className="px-3.5 py-2 rounded-lg bg-[#06B6D4] hover:bg-[#22D3EE] text-[#070B14] text-xs font-bold cursor-pointer"
          >
            Trắc nghiệm Holland RIASEC
          </button>
          <button
            type="button"
            onClick={() => {
              if (audioRef.current) audioRef.current.stop();
              onSelectPathway('explore');
            }}
            className="px-3.5 py-2 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#070B14] text-xs font-bold cursor-pointer"
          >
            Tra cứu tổ hợp &amp; điểm chuẩn
          </button>
        </div>
      </footer>
    </div>
  );
};
