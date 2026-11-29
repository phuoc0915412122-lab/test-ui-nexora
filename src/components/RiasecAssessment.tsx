import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RIASEC_CODES,
  RIASEC_QUESTIONS,
  hasRiasecProfileVariation,
  isValidRiasecAnswer,
  sanitizeRiasecAnswers,
  scoreRiasecAnswers
} from '../services/assessment/recommendationEngine';
import type { RiasecAnswers, RiasecProfile } from '../services/assessment/recommendationEngine';
import { CheckCircle2, ChevronRight, ChevronLeft, RotateCcw, AlertTriangle } from 'lucide-react';
import { sfx } from '../services/soundEffects';

const STORAGE_KEY = 'nexora_riasec_responses_v1';
const QUESTIONS_PER_PAGE = 6;

const RESPONSE_OPTIONS = [
  { value: 1, label: 'Rất không thích', shortLabel: 'Rất ghét' },
  { value: 2, label: 'Không thích', shortLabel: 'Không thích' },
  { value: 3, label: 'Phân vân', shortLabel: 'Phân vân' },
  { value: 4, label: 'Thích', shortLabel: 'Thích' },
  { value: 5, label: 'Rất thích', shortLabel: 'Rất thích' }
] as const;

const DIMENSION_LABELS: Record<(typeof RIASEC_CODES)[number], string> = {
  R: 'Thực tế',
  I: 'Nghiên cứu',
  A: 'Nghệ thuật',
  S: 'Xã hội',
  E: 'Quản lý',
  C: 'Nghiệp vụ'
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
}

export const RiasecAssessment: React.FC<RiasecAssessmentProps> = ({ onProfileChange }) => {
  const [answers, setAnswers] = useState<RiasecAnswers>(() => readStoredAnswers());
  const [pageIndex, setPageIndex] = useState(0);
  const [pageError, setPageError] = useState('');
  const callbackRef = useRef(onProfileChange);

  useEffect(() => {
    callbackRef.current = onProfileChange;
  }, [onProfileChange]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {}
    const profile = scoreRiasecAnswers(answers);
    callbackRef.current(profile.isComplete ? profile : null);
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
    if (window.confirm('Bạn có chắc muốn làm lại bài khảo sát từ đầu?')) {
      setAnswers({});
      setPageIndex(0);
      setPageError('');
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {}
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 shadow-sm">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Khảo sát sở thích nghề nghiệp (60 câu Holland)
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-0.5">
            Đánh giá mức độ hứng thú tự nhiên để tìm nhóm công việc phù hợp nhất với bạn.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-xs font-semibold">
            {profile.isComplete ? 'Đã hoàn thành 60/60' : `${profile.answeredCount}/60 câu (${progressPercent}%)`}
          </div>
          {profile.answeredCount > 0 && (
            <button
              type="button"
              onClick={resetAssessment}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
              title="Làm lại từ đầu"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mt-4">
        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-300 ease-out rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Completed Results Card */}
      {profile.isComplete && (
        <div className="mt-5 p-4 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/25">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-bold text-base">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>Đã xác lập nhóm sở thích nổi trội của bạn</span>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
            {profileHasVariation
              ? `Thế mạnh nổi trội nhất: ${profile.dominantDimensions.map((code) => `${code} (${DIMENSION_LABELS[code]})`).join(' · ')}`
              : 'Các chỉ số sở thích của bạn khá cân bằng trên cả 6 lĩnh vực.'}
          </p>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
            {RIASEC_CODES.map((code) => {
              const isDominant = profile.dominantDimensions.includes(code);
              return (
                <div
                  key={code}
                  className={`p-2.5 rounded-xl border text-center transition-all ${
                    isDominant
                      ? 'border-emerald-300 dark:border-emerald-600 bg-white dark:bg-emerald-900/30 text-slate-900 dark:text-white shadow-sm'
                      : 'border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <div className="text-xs font-semibold">
                    <span className="font-mono">{code}</span> · {DIMENSION_LABELS[code]}
                  </div>
                  <div className={`text-base font-bold font-mono mt-0.5 ${isDominant ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-700 dark:text-slate-300'}`}>
                    {profile.scores[code].toFixed(0)}đ
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Page Question Cards */}
      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400 px-1">
          <span>Trang {safePageIndex + 1} / {pageCount}</span>
          <span>Chọn 1 trong 5 mức độ từ 1 đến 5</span>
        </div>

        {visibleQuestions.map((question, localIndex) => {
          const questionNumber = safePageIndex * QUESTIONS_PER_PAGE + localIndex + 1;
          const currentVal = answers[question.id];
          const isAnswered = isValidRiasecAnswer(currentVal);

          return (
            <div
              key={question.id}
              className={`p-4 rounded-2xl border transition-all ${
                isAnswered
                  ? 'border-blue-200 dark:border-blue-800 bg-blue-50/30 dark:bg-blue-950/20'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
              }`}
            >
              {/* Question text */}
              <div className="flex items-start gap-3">
                <span
                  className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-mono font-bold shrink-0 mt-0.5 ${
                    isAnswered
                      ? 'bg-blue-700 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  {questionNumber}
                </span>
                <span className="text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  {question.text}
                </span>
              </div>

              {/* 5-point choice buttons */}
              <div className="mt-3.5 grid grid-cols-5 gap-1.5 sm:gap-2">
                {RESPONSE_OPTIONS.map((opt) => {
                  const selected = currentVal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setResponse(question.id, opt.value)}
                      className={`flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                        selected
                          ? 'border-blue-600 bg-blue-700 text-white shadow-sm nx-solid-cta'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-blue-300 hover:bg-blue-50/50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span className={`text-sm font-bold ${selected ? 'text-white' : 'text-slate-800 dark:text-slate-200'}`}>
                        {opt.value}
                      </span>
                      <span className={`text-[11px] leading-tight mt-0.5 truncate w-full ${selected ? 'font-semibold text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                        {opt.shortLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Validation alert */}
      {pageError && (
        <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-700 text-amber-800 dark:text-amber-200 text-sm flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" strokeWidth={1.75} />
          <span>{pageError}</span>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goPrevious}
          disabled={safePageIndex === 0}
          className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Trang trước</span>
        </button>

        <div className="flex items-center gap-2">
          {safePageIndex < pageCount - 1 ? (
            <button
              type="button"
              onClick={goNext}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors flex items-center gap-1.5 cursor-pointer ${
                pageComplete
                  ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-sm nx-solid-cta'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300'
              }`}
            >
              <span>Trang tiếp theo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-semibold text-sm flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              <span>Đã hoàn thành 60 câu</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
