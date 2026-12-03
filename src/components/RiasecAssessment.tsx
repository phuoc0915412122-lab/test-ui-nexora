import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  RIASEC_CODES,
  RIASEC_PROFILE_NOTICE,
  RIASEC_QUESTIONS,
  hasRiasecProfileVariation,
  isValidRiasecAnswer,
  sanitizeRiasecAnswers,
  scoreRiasecAnswers
} from '../services/assessment/recommendationEngine';
import type { RiasecAnswers, RiasecProfile } from '../services/assessment/recommendationEngine';
import { CheckCircle2, ChevronRight, ChevronLeft, RotateCcw, Sparkles, Award } from 'lucide-react';
import { sfx } from '../services/soundEffects';
import { formatCanonicalHollandCode } from './HollandHexagonRadar';

const STORAGE_KEY = 'nexora_riasec_responses_v1';
const QUESTIONS_PER_PAGE = 6;

const RESPONSE_OPTIONS = [
  { value: 1, label: 'Rất không thích', shortLabel: 'Rất ghét', icon: '👎', color: 'hover:border-rose-500/60 active:bg-rose-950/40' },
  { value: 2, label: 'Không thích', shortLabel: 'Không thích', icon: '✕', color: 'hover:border-amber-500/60 active:bg-amber-950/40' },
  { value: 3, label: 'Phân vân', shortLabel: 'Phân vân', icon: '—', color: 'hover:border-slate-400 active:bg-slate-800' },
  { value: 4, label: 'Thích', shortLabel: 'Thích', icon: '✓', color: 'hover:border-sky-400 active:bg-sky-950/40' },
  { value: 5, label: 'Rất thích', shortLabel: 'Rất thích', icon: '⭐', color: 'hover:border-emerald-400 active:bg-emerald-950/40' }
] as const;

const DIMENSION_LABELS: Record<(typeof RIASEC_CODES)[number], string> = {
  R: 'Thực tế (Realistic)',
  I: 'Nghiên cứu (Investigative)',
  A: 'Nghệ thuật (Artistic)',
  S: 'Xã hội (Social)',
  E: 'Quản lý (Enterprising)',
  C: 'Nghiệp vụ (Conventional)'
};

function readStoredAnswers(): RiasecAnswers {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? sanitizeRiasecAnswers(JSON.parse(stored)) : {};
  } catch {
    return {};
  }
}

export interface RiasecAssessmentProps {
  onProfileChange: (profile: RiasecProfile | null) => void;
  onProgressChange?: (info: { answeredCount: number; totalCount: number; isComplete: boolean }) => void;
}

export const RiasecAssessment: React.FC<RiasecAssessmentProps> = ({ onProfileChange, onProgressChange }) => {
  const [answers, setAnswers] = useState<RiasecAnswers>({});
  const [pageIndex, setPageIndex] = useState(0);
  const [pageError, setPageError] = useState('');
  const callbackRef = useRef(onProfileChange);
  const progressCallbackRef = useRef(onProgressChange);

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
  }, []);

  useEffect(() => {
    callbackRef.current = onProfileChange;
  }, [onProfileChange]);

  useEffect(() => {
    progressCallbackRef.current = onProgressChange;
  }, [onProgressChange]);

  useEffect(() => {
    const profile = scoreRiasecAnswers(answers);
    callbackRef.current(profile.isComplete ? profile : null);
    progressCallbackRef.current?.({
      answeredCount: profile.answeredCount,
      totalCount: RIASEC_QUESTIONS.length,
      isComplete: profile.isComplete
    });
  }, [answers]);

  const pageCount = Math.ceil(RIASEC_QUESTIONS.length / QUESTIONS_PER_PAGE);
  const safePageIndex = Math.min(pageIndex, Math.max(0, pageCount - 1));
  const visibleQuestions = useMemo(
    () => RIASEC_QUESTIONS.slice(safePageIndex * QUESTIONS_PER_PAGE, (safePageIndex + 1) * QUESTIONS_PER_PAGE),
    [safePageIndex]
  );
  const profile = useMemo(() => scoreRiasecAnswers(answers), [answers]);
  const profileHasVariation = hasRiasecProfileVariation(profile);
  const pageComplete = visibleQuestions.every((question) => isValidRiasecAnswer(answers[question.id]));
  const progressPercent = RIASEC_QUESTIONS.length
    ? Math.round((profile.answeredCount / RIASEC_QUESTIONS.length) * 100)
    : 0;

  const setResponse = (questionId: string, answer: number) => {
    sfx.playUiClick();
    setAnswers((previous) => ({ ...previous, [questionId]: answer }));
    setPageError('');
  };

  const goNext = () => {
    if (!pageComplete) {
      setPageError('Bạn hãy chọn mức độ cho đủ cả 6 câu trong phần này trước khi chuyển trang nhé.');
      return;
    }
    sfx.playUiClick();
    setPageError('');
    setPageIndex((previous) => Math.min(pageCount - 1, previous + 1));
  };

  const goPrevious = () => {
    sfx.playUiClick();
    setPageError('');
    setPageIndex((previous) => Math.max(0, previous - 1));
  };

  const resetAssessment = () => {
    sfx.playUiClick();
    if (window.confirm('Bạn có chắc chắn muốn làm lại bài trắc nghiệm từ đầu?')) {
      setAnswers({});
      setPageIndex(0);
      setPageError('');
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  };

  return (
    <div className="rounded-2xl border border-cyan-500/25 bg-[#0D121D] p-4 sm:p-6 shadow-xl">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Trắc Nghiệm Sở Thích Nghề Nghiệp (Holland RIASEC 60 Câu)
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Đánh giá sở thích tự nhiên để phát hiện năng lực và ngành học phù hợp nhất.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-semibold">
            {profile.isComplete ? 'Đã hoàn thành 60/60' : `Tiến độ: ${profile.answeredCount}/60 (${progressPercent}%)`}
          </div>
          {profile.answeredCount > 0 && (
            <button
              type="button"
              onClick={resetAssessment}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800/80 transition-colors"
              title="Làm lại từ đầu"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Modern Slim Progress Bar */}
      <div className="mt-4">
        <div className="w-full h-1.5 bg-slate-800/80 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-emerald-400 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Completed Results Card */}
      {profile.isComplete && (
        <div className="mt-5 p-4 rounded-xl border border-emerald-500/40 bg-emerald-950/20 shadow-inner">
          <div className="flex flex-wrap items-center justify-between gap-2 text-emerald-400 font-bold text-sm sm:text-base">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Mật mã RIASEC của bạn đã xác lập thành công!</span>
            </div>
            {profileHasVariation && (
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-950 border border-emerald-400/50 font-mono text-sm font-extrabold text-emerald-200 tracking-widest">
                Mật mã chuẩn: {formatCanonicalHollandCode(profile.scores, 3)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-300 mt-1">
            {profileHasVariation
              ? `Nhóm thế mạnh nổi trội nhất của bạn: ${profile.dominantDimensions.map(code => `${code} (${DIMENSION_LABELS[code]})`).join(' · ')}`
              : 'Các chỉ số sở thích của bạn khá cân bằng trên cả 6 lĩnh vực.'}
          </p>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {RIASEC_CODES.map((code) => {
              const isDominant = profile.dominantDimensions.includes(code);
              return (
                <div
                  key={code}
                  className={`p-2.5 rounded-lg border text-center transition-all ${
                    isDominant
                      ? 'border-emerald-400/80 bg-emerald-900/30 text-white shadow-sm'
                      : 'border-slate-800 bg-[#0A0E17]/60 text-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-mono font-bold text-slate-300">
                    {code} · {DIMENSION_LABELS[code].split(' ')[0]}
                  </div>
                  <div className={`text-base font-extrabold mt-0.5 ${isDominant ? 'text-emerald-300' : 'text-slate-300'}`}>
                    {profile.scores[code].toFixed(0)}đ
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Lưu ý trước khi làm trắc nghiệm */}
      {safePageIndex === 0 && (
        <div className="mt-4 rounded-xl border border-cyan-500/25 bg-cyan-950/20 px-3.5 py-2.5 text-xs text-slate-300 leading-relaxed flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-bold text-cyan-300">Lưu ý trước khi làm trắc nghiệm:</span>
          <span>Chọn theo sở thích tự nhiên chứ không phải điểm số hiện tại</span>
          <span>· Không có đáp án đúng hay sai</span>
          <span>· Dữ liệu bắt đầu mới mỗi lần tải trang</span>
        </div>
      )}

      {/* Page Question Cards */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`riasec-page-${safePageIndex}`}
          initial={{ opacity: 0, x: 14 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -14 }}
          transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          className="mt-5 space-y-3.5"
        >
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-1">
            <span>Phần {safePageIndex + 1} / {pageCount}</span>
            <span>Chọn 1 trong 5 mức độ phù hợp</span>
          </div>

          {visibleQuestions.map((question, localIndex) => {
            const questionNumber = safePageIndex * QUESTIONS_PER_PAGE + localIndex + 1;
            const currentVal = answers[question.id];
            const isAnswered = isValidRiasecAnswer(currentVal);

            return (
              <div
                key={question.id}
                className={`p-3.5 sm:p-4 rounded-xl border transition-all ${
                  isAnswered
                    ? 'border-cyan-500/30 bg-[#0B1019]/90'
                    : 'border-slate-800 bg-[#0A0D15]/80 hover:border-slate-700'
                }`}
              >
                {/* Question text */}
                <div className="flex items-start gap-2.5">
                  <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-mono font-bold shrink-0 mt-0.5 ${
                    isAnswered ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {questionNumber}
                  </span>
                  <span className="text-sm font-medium text-slate-100 leading-snug">
                    {question.text}
                  </span>
                </div>

                {/* Simplified, elegant 5-point choice buttons */}
                <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
                  {RESPONSE_OPTIONS.map((opt) => {
                    const selected = currentVal === opt.value;
                    return (
                      <motion.button
                        key={opt.value}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => setResponse(question.id, opt.value)}
                        className={`group relative min-h-[44px] flex flex-col items-center justify-center py-2 px-1 rounded-lg border text-center transition-colors cursor-pointer ${
                          selected
                            ? 'border-cyan-400 bg-cyan-950/70 text-cyan-200 shadow-md shadow-cyan-950/60 ring-1 ring-cyan-400'
                            : 'border-slate-800/90 bg-[#121824]/60 text-slate-300 hover:border-slate-600 hover:bg-[#151D2C]'
                        }`}
                      >
                        <span className={`text-xs sm:text-sm font-bold ${selected ? 'text-cyan-300 scale-110' : 'text-slate-400 group-hover:text-slate-200'}`}>
                          {opt.value}
                        </span>
                        <span className={`text-[11px] leading-tight mt-0.5 truncate w-full ${
                          selected ? 'font-semibold text-cyan-200' : 'text-slate-400 group-hover:text-slate-300'
                        }`}>
                          {opt.shortLabel}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </motion.div>
      </AnimatePresence>

      {/* Validation alert */}
      {pageError && (
        <div className="mt-4 p-3 rounded-lg bg-amber-950/40 border border-amber-500/40 text-amber-200 text-xs flex items-center gap-2">
          <span>⚠️</span>
          <span>{pageError}</span>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrevious}
          disabled={safePageIndex === 0}
          className="px-4 py-2 rounded-xl border border-slate-700 hover:border-slate-600 bg-slate-900/60 hover:bg-slate-800 text-xs font-semibold text-slate-300 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Phần trước</span>
        </button>

        <div className="flex items-center gap-2">
          {safePageIndex < pageCount - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-lg ${
                pageComplete
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/20'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              <span>Phần tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-4 py-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Đã hoàn thành toàn bộ câu hỏi</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
