import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, CheckCircle2, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import {
  RIASEC_CODES,
  RIASEC_PROFILE_NOTICE,
  RIASEC_QUESTIONS,
  hasRiasecProfileVariation,
  isValidRiasecAnswer,
  scoreRiasecAnswers,
  type RiasecAnswers,
  type RiasecProfile,
} from '../../services/assessment/recommendationEngine';
import { formatCanonicalHollandCode } from '../../utils/riasecHelpers';

const STORAGE_KEY = 'nexora_riasec_responses_v1';
const QUESTIONS_PER_PAGE = 6;

const RESPONSE_OPTIONS = [
  { value: 1, label: 'Rất không thích' },
  { value: 2, label: 'Không thích' },
  { value: 3, label: 'Phân vân' },
  { value: 4, label: 'Thích' },
  { value: 5, label: 'Rất thích' },
] as const;

const DIMENSION_LABELS: Record<(typeof RIASEC_CODES)[number], string> = {
  R: 'Thực tế (Realistic)',
  I: 'Nghiên cứu (Investigative)',
  A: 'Nghệ thuật (Artistic)',
  S: 'Xã hội (Social)',
  E: 'Quản lý (Enterprising)',
  C: 'Nghiệp vụ (Conventional)',
};

export interface RiasecAssessmentProps {
  onProfileChange: (profile: RiasecProfile | null) => void;
  onProgressChange?: (info: { answeredCount: number; totalCount: number; isComplete: boolean }) => void;
}

export const RiasecAssessment: React.FC<RiasecAssessmentProps> = ({
  onProfileChange,
  onProgressChange,
}) => {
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
    callbackRef.current(profile.answeredCount > 0 ? profile : null);
    progressCallbackRef.current?.({
      answeredCount: profile.answeredCount,
      totalCount: RIASEC_QUESTIONS.length,
      isComplete: profile.isComplete,
    });
  }, [answers]);

  const pageCount = Math.ceil(RIASEC_QUESTIONS.length / QUESTIONS_PER_PAGE);
  const safePageIndex = Math.min(pageIndex, Math.max(0, pageCount - 1));
  const visibleQuestions = useMemo(
    () =>
      RIASEC_QUESTIONS.slice(
        safePageIndex * QUESTIONS_PER_PAGE,
        (safePageIndex + 1) * QUESTIONS_PER_PAGE
      ),
    [safePageIndex]
  );
  const profile = useMemo(() => scoreRiasecAnswers(answers), [answers]);
  const profileHasVariation = hasRiasecProfileVariation(profile);
  const pageComplete = visibleQuestions.every((q) => isValidRiasecAnswer(answers[q.id]));
  const progressPercent = RIASEC_QUESTIONS.length
    ? Math.round((profile.answeredCount / RIASEC_QUESTIONS.length) * 100)
    : 0;

  const setResponse = (questionId: string, answer: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: answer }));
    setPageError('');
  };

  const goNext = () => {
    if (!pageComplete) {
      setPageError('Vui lòng chọn mức độ cho cả 6 câu trong trang hiện tại trước khi chuyển tiếp.');
      return;
    }
    setPageError('');
    setPageIndex((prev) => Math.min(pageCount - 1, prev + 1));
  };

  const goPrevious = () => {
    setPageError('');
    setPageIndex((prev) => Math.max(0, prev - 1));
  };

  const resetAssessment = () => {
    if (window.confirm('Bạn có chắc chắn muốn làm lại bài trắc nghiệm Holland 60 câu từ đầu?')) {
      setAnswers({});
      setPageIndex(0);
      setPageError('');
    }
  };

  return (
    <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4 text-xs text-[#0F172A]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
        <div>
          <h3 className="text-sm font-bold text-brand-deep">
            Trắc nghiệm Sở thích Nghề nghiệp Holland RIASEC (60 câu O*NET IPSF)
          </h3>
          <p className="text-[11px] text-[#475569] mt-0.5">{RIASEC_PROFILE_NOTICE}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono font-bold tabular-nums">
            {profile.answeredCount}/{RIASEC_QUESTIONS.length} câu ({progressPercent}%)
          </span>
          {profile.answeredCount > 0 && (
            <button
              type="button"
              onClick={resetAssessment}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Làm lại</span>
            </button>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 rounded-none bg-[#E2E8F0] overflow-hidden">
        <div
          className="h-full bg-brand transition-all duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Questions List */}
      <div className="border border-hairline rounded-[2px] bg-[#F8FAFC] divide-y divide-hairline">
        {visibleQuestions.map((q, idx) => {
          const globalNum = safePageIndex * QUESTIONS_PER_PAGE + idx + 1;
          const currentVal = answers[q.id];
          return (
            <div
              key={q.id}
              className="p-3 space-y-2"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="font-semibold text-[#0F172A] leading-snug">
                  <span className="font-mono text-brand-deep mr-1.5">Câu {globalNum}.</span>
                  <span>{q.text}</span>
                </div>
                <span className="px-1.5 py-0.5 rounded-[2px] bg-white border border-[#CBD5E1] font-mono text-[10px] font-bold text-[#475569] shrink-0">
                  {q.dimension}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {RESPONSE_OPTIONS.map((opt) => {
                  const selected = currentVal === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setResponse(q.id, opt.value)}
                      aria-pressed={selected}
                      className={`px-2 py-2 rounded-[2px] border text-[11px] font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint hover:border-brand-tint'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {pageError && (
        <div role="alert" className="p-2.5 rounded bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] font-semibold">
          {pageError}
        </div>
      )}

      {/* Pagination Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D8DDE2]">
        <button
          type="button"
          onClick={goPrevious}
          disabled={safePageIndex === 0}
          className="inline-flex items-center gap-1 px-3 py-2 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] disabled:opacity-45 font-semibold cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Trang trước</span>
        </button>

        <span className="font-mono text-[#475569] font-semibold tabular-nums">
          Trang {safePageIndex + 1} / {pageCount}
        </span>

        <button
          type="button"
          onClick={goNext}
          disabled={safePageIndex >= pageCount - 1}
          className="inline-flex items-center gap-1 px-3.5 py-2 rounded text-white font-bold disabled:opacity-45 cursor-pointer"
          style={{ backgroundColor: 'var(--nx-accent, #0B66B2)' }}
        >
          <span>Trang tiếp</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Result Summary when complete */}
      {profile.isComplete && (
        <div className="p-3.5 rounded-md bg-[#DCFCE7] border border-[#86EFAC] text-[#166534] space-y-1.5">
          <div className="flex items-center gap-2 font-bold">
            <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Đã hoàn thành 60 câu Holland! Mã tổ hợp nổi bật:{' '}
              {formatCanonicalHollandCode(profile.scores, 3) || profile.dominantDimensions.slice(0, 3).join('')}
            </span>
          </div>
          {!profileHasVariation && (
            <p className="text-[11px] text-[#92400E]">
              Lưu ý: Các câu trả lời đang có mức độ giống nhau cao — bạn nên phân biệt rõ sở thích để kết quả chính xác hơn.
            </p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-1.5 pt-1">
            {RIASEC_CODES.map((code) => (
              <div key={code} className="p-1.5 rounded bg-white border border-[#86EFAC] text-center">
                <div className="font-mono font-bold text-[#004A99]">{code}</div>
                <div className="text-[10px] text-[#475569] truncate">{DIMENSION_LABELS[code]}</div>
                <div className="font-mono font-bold text-[#0F172A] tabular-nums">{profile.scores[code]}</div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1 text-[11px] font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Điểm đã tự động đồng bộ vào Biểu đồ lục giác Holland bên dưới.</span>
          </div>
        </div>
      )}
    </div>
  );
};
