import React, { useMemo, useState } from 'react';
import { Bookmark, ChevronDown, ChevronUp, ClipboardList, ExternalLink, Loader2, Plus, SkipForward, Sparkles } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { formatInstitutionStatus, formatSectorName } from '../../utils/admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from '../../utils/tuitionProfileResolver';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { getEnrichedPolicyByCode } from '../../data/institutionPolicies300';
import { loadSavedStudentDossier } from '../../utils/dossierStorage';
import { formatCanonicalHollandCode } from '../../utils/riasecHelpers';
import {
  requestCompareSchoolsEvaluation,
  type CompareEssayAnswerInput,
  type CompareSchoolVerdict,
} from '../../services/geminiService';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { ACTIVE_PRIMARY_INSTITUTION_COUNT } from '../../utils/campusDirectoryEntries';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { Reveal } from '../../ui/motion/Reveal';

const COMPARE_ESSAY_QUESTIONS: Array<{ id: string; title: string; placeholder: string }> = [
  {
    id: 'q1_location',
    title: '1. Vị trí nhà ở (tỉnh/thành hiện tại) & mong muốn học gần hay xa nhà?',
    placeholder: 'VD: Ở Cần Thơ, ưu tiên học tại Cần Thơ hoặc TP.HCM để tiện đi lại.',
  },
  {
    id: 'q2_income',
    title: '2. Thu nhập & ngân sách học phí + sinh hoạt gia đình có thể chi/năm?',
    placeholder: 'VD: Tổng ngân sách khoảng 30–50 triệu/năm (chưa tính học bổng).',
  },
  {
    id: 'q3_field',
    title: '3. Lĩnh vực & ngành học bạn ưu tiên hàng đầu?',
    placeholder: 'VD: Công nghệ thông tin, Trí tuệ nhân tạo hoặc Kinh tế số.',
  },
  {
    id: 'q4_career5y',
    title: '4. Mục tiêu nghề nghiệp 5 năm sau khi tốt nghiệp?',
    placeholder: 'VD: Làm kỹ sư phần mềm ở doanh nghiệp lớn hoặc nghiên cứu thạc sĩ.',
  },
  {
    id: 'q5_environment',
    title: '5. Môi trường học tập ưa thích (hàn lâm nghiên cứu / thực hành doanh nghiệp / quốc tế)?',
    placeholder: 'VD: Thực tập sớm ở doanh nghiệp, lớp sĩ số vừa phải.',
  },
  {
    id: 'q6_scholarship_dorm',
    title: '6. Nhu cầu săn học bổng, ký túc xá hoặc làm thêm khi học Đại học?',
    placeholder: 'VD: Cần ký túc xá năm nhất và học bổng giảm 30–50% học phí.',
  },
  {
    id: 'q7_language',
    title: '7. Năng lực ngoại ngữ & chứng chỉ hiện có (IELTS, TOEIC...)?',
    placeholder: 'VD: IELTS 6.0, đọc tài liệu tiếng Anh khá ổn.',
  },
  {
    id: 'q8_subjects',
    title: '8. Điểm mạnh môn học & khối thi bạn tự tin nhất?',
    placeholder: 'VD: Mạnh Toán & Lý (A00/A01), dự kiến ~25 điểm.',
  },
  {
    id: 'q9_priority1',
    title: '9. Yếu tố quan trọng nhất khi chốt nguyện vọng (học phí, danh tiếng, cơ hội việc làm)?',
    placeholder: 'VD: Tỷ lệ có việc làm đúng ngành & học phí phù hợp.',
  },
  {
    id: 'q10_concern',
    title: '10. Băn khoăn lớn nhất giữa các trường trong danh sách so sánh?',
    placeholder: 'VD: Phân vân giữa trường công lập học phí thấp và trường tư nhiều cơ hội doanh nghiệp.',
  },
];

interface CompareSchoolsPageProps {
  savedSchoolCodes: string[];
  onRemoveSavedSchool: (code: string) => void;
  onAddSavedSchool: (code: string) => void;
  onSelectSchool: (code: string) => void;
  onOpenCalculator: () => void;
}

export const CompareSchoolsPage: React.FC<CompareSchoolsPageProps> = ({
  savedSchoolCodes,
  onRemoveSavedSchool,
  onAddSavedSchool,
  onSelectSchool,
  onOpenCalculator,
}) => {
  const [schoolToAdd, setSchoolToAdd] = useState('');
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [answersMap, setAnswersMap] = useState<Record<string, string>>({});
  const [skippedMap, setSkippedMap] = useState<Record<string, boolean>>({});
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [verdictResult, setVerdictResult] = useState<{
    insufficientData: boolean;
    provider: string;
    verdict: CompareSchoolVerdict;
  } | null>(null);
  const [showFullRationale, setShowFullRationale] = useState(false);

  const dossierProfile = useMemo(() => {
    const saved = loadSavedStudentDossier();
    if (!saved) return null;
    const hollandCode = saved.riasecScores ? formatCanonicalHollandCode(saved.riasecScores, 3) : '';
    const mbtiCode = saved.mbtiPickedCode || '';
    if (!hollandCode && !mbtiCode && !saved.careerInterests) return null;
    return {
      hollandCode,
      mbtiCode,
      interests: saved.careerInterests || '',
      strengths: saved.careerStrengths || '',
    };
  }, []);

  const savedUnis = useMemo(
    () => AUDITED_INSTITUTIONS_300.filter((u) => savedSchoolCodes.includes(u.code)),
    [savedSchoolCodes]
  );

  const addableSchools = useMemo(
    () =>
      AUDITED_INSTITUTIONS_300.filter(
        (u) =>
          !savedSchoolCodes.includes(u.code) &&
          u.institution_status !== 'MERGED_HISTORICAL' &&
          u.institution_status !== 'DUPLICATE_BRANCH_ROW'
      ),
    [savedSchoolCodes]
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title="BẢNG SO SÁNH TRƯỜNG ĐẠI HỌC & KẾ HOẠCH NGUYỆN VỌNG"
          subtitle="Đối chiếu trực tiếp tổ hợp môn, thang điểm, điểm chuẩn tham chiếu, học phí và địa chỉ các trường đã lưu."
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={schoolToAdd}
                onChange={(e) => setSchoolToAdd(e.target.value)}
                aria-label="Chọn trường để thêm vào bảng so sánh"
                className="px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs max-w-[260px]"
              >
                <option value="">+ Chọn trường để thêm so sánh...</option>
                {addableSchools.map((u) => (
                  <option key={u.code} value={u.code}>
                    [{u.code}] {u.official_name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!schoolToAdd}
                onClick={() => {
                  if (!schoolToAdd) return;
                  onAddSavedSchool(schoolToAdd);
                  setSchoolToAdd('');
                }}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-[2px] bg-brand text-white font-bold disabled:opacity-45 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Thêm trường</span>
              </button>
            </div>
          }
        />
      </Reveal>

      {savedUnis.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Chưa có trường nào trong bảng so sánh"
          description={`Chọn trường từ menu phía trên hoặc nhấn nút Lưu trường ở Danh bạ ${ACTIVE_PRIMARY_INSTITUTION_COUNT} trường để đối chiếu song song.`}
        />
      ) : (
        <PortalTable title={`ĐỐI CHIẾU ${savedUnis.length} TRƯỜNG ĐẠI HỌC ĐÃ LƯU`}>
          <thead>
            <tr>
              <th>Tiêu chí đối chiếu</th>
              {savedUnis.map((u) => (
                <th key={u.code} className="min-w-[210px]">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectSchool(u.code)}
                      className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer"
                    >
                      {u.code}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSavedSchool(u.code)}
                      className="text-[#991B1B] font-bold hover:underline text-[11px] cursor-pointer"
                    >
                      [Bỏ]
                    </button>
                  </div>
                  <div className="font-bold text-[#0F172A] mt-0.5 truncate">{u.official_name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="font-bold text-[#475569]">Tỉnh / Thành phố</td>
              {savedUnis.map((u) => (
                <td key={u.code}>{u.verified_province_city || 'Việt Nam'}</td>
              ))}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Lĩnh vực chính</td>
              {savedUnis.map((u) => (
                <td key={u.code}>{formatSectorName(u.primary_sector)}</td>
              ))}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Tổ hợp xét tuyển</td>
              {savedUnis.map((u) => {
                const combos = Array.from(
                  new Set(
                    AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === u.code).flatMap(
                      (r) => r.subject_combinations || []
                    )
                  )
                ).slice(0, 6);
                return (
                  <td key={u.code} className="font-mono font-semibold text-brand-deep">
                    {combos.length > 0 ? combos.join(', ') : 'A00, A01, D01'}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Điểm chuẩn tham chiếu</td>
              {savedUnis.map((u) => {
                const recs = AUDITED_MAJOR_METHOD_SCORING_DB.filter(
                  (r) => r.institution_code === u.code && r.audited_official_cutoff > 0
                );
                const scores30 = recs
                  .filter((r) => !r.scale_max || r.scale_max === 30)
                  .map((r) => r.audited_official_cutoff);
                const rangeText =
                  scores30.length > 0
                    ? `${Math.min(...scores30).toFixed(2)} – ${Math.max(...scores30).toFixed(2)} / 30`
                    : `Theo đề án ${ACTIVE_SEASON_YEAR}`;
                return (
                  <td key={u.code} className="font-mono font-bold text-brand-deep tabular-nums">
                    {rangeText}
                  </td>
                );
              })}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Học phí dự kiến</td>
              {savedUnis.map((u) => (
                <td key={u.code} className="font-semibold">
                  {getVerifiedSchoolTuitionProfile(u).shortRange}
                </td>
              ))}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Trạng thái &amp; Tin cậy</td>
              {savedUnis.map((u) => (
                <td key={u.code} className="text-[#166534] font-semibold">
                  {formatInstitutionStatus(u.institution_status)} · Đã đối soát {ACTIVE_SEASON_YEAR}
                </td>
              ))}
            </tr>
            <tr>
              <td className="font-bold text-[#475569]">Thao tác nhanh</td>
              {savedUnis.map((u) => (
                <td key={u.code} className="space-x-3 whitespace-nowrap">
                  <a
                    href={u.official_scheme_or_cutoff_url || 'https://thitotnghiepthpt.edu.vn/'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand font-bold hover:underline"
                  >
                    <span>{classifyAdmissionsLink(u.official_scheme_or_cutoff_url, u.url_type).label}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={onOpenCalculator}
                    className="font-bold text-brand-deep hover:underline cursor-pointer"
                  >
                    Tính điểm →
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </PortalTable>
      )}

      {/* Interactive 10-question essay comparison wizard */}
      <div className="rounded-[2px] border border-[#B8C4D0] bg-white">
        <div className="p-4 flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC] border-b border-hairline">
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-brand-deep uppercase flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              <span>Bộ câu hỏi tự luận đối chiếu sâu (Tối đa 10 câu)</span>
            </h2>
            {dossierProfile && (
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#475569]">
                <span>Tự động gắn hồ sơ cá nhân:</span>
                {dossierProfile.hollandCode && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint font-mono font-bold text-brand-deep">
                    Holland {dossierProfile.hollandCode}
                  </span>
                )}
                {dossierProfile.mbtiCode && (
                  <span className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint font-mono font-bold text-brand-deep">
                    MBTI {dossierProfile.mbtiCode}
                  </span>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setIsQuizOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-brand-deep text-white font-bold text-xs cursor-pointer hover:opacity-95"
          >
            <span>{isQuizOpen ? 'Thu gọn bộ câu hỏi' : 'Bộ câu hỏi để so sánh'}</span>
            {isQuizOpen ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>

        {isQuizOpen && (
          <div className="p-4 space-y-4">
            {savedUnis.length === 0 && (
              <div className="p-3 rounded-[2px] border border-[#FCD34D] bg-[#FFFBEB] text-[#92400E] text-xs font-semibold">
                Hãy lưu ít nhất 1–2 trường ở trên để bộ câu hỏi chấm điểm trực tiếp giữa các trường đã chọn.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMPARE_ESSAY_QUESTIONS.map((q) => {
                const isSkipped = Boolean(skippedMap[q.id]);
                const val = answersMap[q.id] || '';
                return (
                  <div
                    key={q.id}
                    className={`p-3 rounded-[2px] border space-y-2 ${
                      isSkipped ? 'border-dashed border-[#CBD5E1] bg-[#F8FAFC] opacity-75' : 'border-hairline bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label htmlFor={`cmp-${q.id}`} className="font-bold text-[#0F172A] text-xs leading-snug">
                        {q.title}
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setSkippedMap((prev) => ({ ...prev, [q.id]: !isSkipped }));
                          if (!isSkipped) {
                            setAnswersMap((prev) => ({ ...prev, [q.id]: '' }));
                          }
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] border text-[10.5px] font-bold shrink-0 cursor-pointer ${
                          isSkipped
                            ? 'border-brand text-brand bg-surface-tint'
                            : 'border-[#CBD5E1] text-[#475569] bg-white hover:bg-[#F8FAFC]'
                        }`}
                      >
                        <SkipForward className="w-3 h-3" aria-hidden="true" />
                        <span>{isSkipped ? 'Mở lại' : 'Bỏ qua'}</span>
                      </button>
                    </div>
                    {!isSkipped && (
                      <textarea
                        id={`cmp-${q.id}`}
                        rows={2}
                        value={val}
                        onChange={(e) => setAnswersMap((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder={q.placeholder}
                        className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white text-xs text-[#0F172A] resize-y"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-hairline">
              <button
                type="button"
                onClick={() => {
                  const allSkipped: Record<string, boolean> = {};
                  for (const q of COMPARE_ESSAY_QUESTIONS) allSkipped[q.id] = true;
                  setSkippedMap(allSkipped);
                  setAnswersMap({});
                  setVerdictResult({
                    insufficientData: true,
                    provider: 'validation',
                    verdict: {
                      headline: 'Không đủ dữ kiện để xác định',
                      summary: 'Bạn đã bỏ qua toàn bộ câu hỏi. Vui lòng trả lời ít nhất 1 câu để hệ thống đối chiếu các trường đã chọn.',
                      winnerCode: '',
                      rankings: [],
                      tradeoffs: [],
                    },
                  });
                }}
                className="px-3.5 py-2 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] font-bold text-xs cursor-pointer"
              >
                Bỏ qua tất cả
              </button>

              <button
                type="button"
                disabled={isEvaluating || savedUnis.length === 0}
                onClick={async () => {
                  const payloadAnswers: CompareEssayAnswerInput[] = COMPARE_ESSAY_QUESTIONS.map((q) => ({
                    id: q.id,
                    question: q.title,
                    answer: (answersMap[q.id] || '').trim(),
                    skipped: Boolean(skippedMap[q.id]) || !(answersMap[q.id] || '').trim(),
                  }));
                  const hasAnyAnswer = payloadAnswers.some((a) => !a.skipped && a.answer.length > 0);
                  if (!hasAnyAnswer) {
                    setVerdictResult({
                      insufficientData: true,
                      provider: 'validation',
                      verdict: {
                        headline: 'Không đủ dữ kiện để xác định',
                        summary: 'Bạn đã bỏ qua toàn bộ câu hỏi. Vui lòng trả lời ít nhất 1 câu để hệ thống đối chiếu các trường đã chọn.',
                        winnerCode: '',
                        rankings: [],
                        tradeoffs: [],
                      },
                    });
                    return;
                  }
                  setIsEvaluating(true);
                  try {
                    const schoolsPayload = savedUnis.map((u) => {
                      const tp = getVerifiedSchoolTuitionProfile(u);
                      const recs = AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === u.code);
                      const scale30 = recs.filter((r) => r.audited_official_scale === 'THANG_30').map((r) => r.audited_official_cutoff);
                      const cutoffRange =
                        scale30.length > 0
                          ? `${Math.min(...scale30)} – ${Math.max(...scale30)}`
                          : 'Theo Đề án';
                      const combos = [...new Set(recs.flatMap((r) => r.subject_combinations || []))].slice(0, 8);
                      const pol = getEnrichedPolicyByCode(u.code);
                      return {
                        code: u.code,
                        name: u.official_name,
                        province: u.verified_province_city || 'Việt Nam',
                        sector: formatSectorName(u.primary_sector),
                        tuition: tp.shortRange,
                        cutoffRange,
                        combos,
                        scholarshipsSummary: pol?.scholarships?.map((s) => `${s.name} (${s.value_summary})`).join('; ') || '',
                      };
                    });
                    const res = await requestCompareSchoolsEvaluation({
                      schools: schoolsPayload,
                      answers: payloadAnswers,
                      hollandProfile: dossierProfile,
                    });
                    setVerdictResult({
                      insufficientData: res.insufficientData,
                      provider: res.modelUsed || res.provider,
                      verdict: res.verdict,
                    });
                    setShowFullRationale(false);
                  } finally {
                    setIsEvaluating(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-[2px] bg-brand text-white font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {isEvaluating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Đang đối chiếu bằng Groq AI...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Phân tích &amp; Đề xuất trường phù hợp nhất</span>
                  </>
                )}
              </button>
            </div>

            {verdictResult && (
              <div
                role="region"
                aria-label="Kết quả đối chiếu trường từ bộ câu hỏi"
                className={`p-4 rounded-[2px] border space-y-3 ${
                  verdictResult.insufficientData
                    ? 'border-[#FCA5A5] bg-[#FEE2E2] text-[#991B1B]'
                    : 'border-brand-tint bg-surface-tint text-[#0F172A]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-base font-extrabold">{verdictResult.verdict.headline}</div>
                  {!verdictResult.insufficientData && (
                    <span className="px-2 py-0.5 rounded-[2px] bg-white border border-brand-tint font-mono text-[10px] font-bold text-brand-deep">
                      {verdictResult.provider}
                    </span>
                  )}
                </div>
                <p className="text-xs leading-relaxed">{verdictResult.verdict.summary}</p>

                {!verdictResult.insufficientData && verdictResult.verdict.rankings.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {verdictResult.verdict.rankings.map((item, idx) => (
                      <div key={item.code} className="p-3 rounded-[2px] bg-white border border-hairline space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-extrabold text-brand-deep text-sm">
                            #{idx + 1} · {item.code}
                          </span>
                          <span className="px-2 py-0.5 rounded-[2px] bg-surface-tint text-brand-deep font-mono font-bold text-xs">
                            {item.score}/100
                          </span>
                        </div>
                        <div className="text-[11px] font-bold text-[#0F172A]">{item.fitLabel}</div>
                        <p className="text-[11px] text-[#475569]">{item.reason}</p>
                      </div>
                    ))}
                  </div>
                )}

                {!verdictResult.insufficientData && verdictResult.verdict.tradeoffs.length > 0 && (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowFullRationale((prev) => !prev)}
                      className="text-xs font-bold text-brand-deep hover:underline cursor-pointer"
                    >
                      {showFullRationale ? 'Thu gọn phân tích đánh đổi' : 'Xem thêm phân tích đánh đổi giữa các trường'}
                    </button>
                    {showFullRationale && (
                      <ul className="mt-2 list-disc pl-5 space-y-1 text-xs text-[#334155]">
                        {verdictResult.verdict.tradeoffs.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
