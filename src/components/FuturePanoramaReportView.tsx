import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Printer,
  RefreshCw,
  Target,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  UserCheck,
  CalendarClock
} from 'lucide-react';
import type {
  FuturePanoramaReport,
  GradebookAnalysisSummary
} from '../data/structuredAdmissionsCatalog';

interface FuturePanoramaReportViewProps {
  report: FuturePanoramaReport;
  gradebookSummary: GradebookAnalysisSummary;
  isRefreshingAI?: boolean;
  selectedSchoolName?: string;
  selectedSchoolCode?: string;
  selectedMajorName?: string;
  selectedComboCode?: string | null;
  selectedTargetJob?: string;
  onRefreshWithDeepSeek?: () => void;
  onSelectMajorByName?: (majorName: string) => void;
  onSelectSchoolByCode?: (schoolCode: string) => void;
}

export const FuturePanoramaReportView: React.FC<FuturePanoramaReportViewProps> = ({
  report,
  gradebookSummary,
  isRefreshingAI = false,
  selectedSchoolName,
  selectedSchoolCode,
  selectedMajorName,
  selectedComboCode,
  selectedTargetJob,
  onRefreshWithDeepSeek,
  onSelectMajorByName,
  onSelectSchoolByCode
}) => {
  const [showIdentityDetails, setShowIdentityDetails] = useState(false);
  const [showTimelineDetails, setShowTimelineDetails] = useState(false);
  const [showGradebookDetails, setShowGradebookDetails] = useState(false);
  const [showAllPrograms, setShowAllPrograms] = useState(false);
  const [tierFilter, setTierFilter] = useState<'all' | 'safe' | 'target' | 'reach'>('all');

  const handlePrintReport = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const mergedUniversityRows = useMemo(() => {
    const safe = report.universityTiers.safeGroup.map((item) => ({
      ...item,
      tier: 'safe' as const,
      tierBadge: 'An toàn',
      badgeClass: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
    }));
    const target = report.universityTiers.targetGroup.map((item) => ({
      ...item,
      tier: 'target' as const,
      tierBadge: 'Vừa sức',
      badgeClass: 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-700'
    }));
    const reach = report.universityTiers.reachGroup.map((item) => ({
      ...item,
      tier: 'reach' as const,
      tierBadge: 'Thử sức',
      badgeClass: 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-700'
    }));
    const all = [...safe, ...target, ...reach];
    return tierFilter === 'all' ? all : all.filter((r) => r.tier === tierFilter);
  }, [report.universityTiers, tierFilter]);

  const topHolland = useMemo(
    () => [...report.identitySection.hollandBreakdown].sort((a, b) => b.score - a.score).slice(0, 3),
    [report.identitySection.hollandBreakdown]
  );

  const activeComboLabel = selectedComboCode || report.academicSection.comboCode;
  const activeMajorLabel = selectedMajorName || report.majorGroups[0]?.majors[0] || 'Chưa chọn';

  return (
    <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-7 shadow-sm space-y-6 text-slate-900 dark:text-slate-100">
      {/* 1. TỔNG QUAN QUYẾT ĐỊNH (NGÀNH + TỔ HỢP + TRƯỜNG MỤC TIÊU) */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Hồ sơ tuyển sinh 1 trang
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">{report.reportDate}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            {report.studentName} — {activeMajorLabel}
            {activeComboLabel ? (
              <span className="ml-2 font-mono text-lg text-blue-700 dark:text-blue-300">({activeComboLabel})</span>
            ) : null}
          </h2>
          {selectedSchoolName && (
            <p className="text-sm text-emerald-700 dark:text-emerald-300 font-semibold">
              Trường mục tiêu: {selectedSchoolName}
              {selectedSchoolCode ? <span className="font-mono ml-1">[{selectedSchoolCode}]</span> : null}
              {selectedTargetJob ? ` · Nghề hướng tới: ${selectedTargetJob}` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {onRefreshWithDeepSeek && (
            <button
              type="button"
              disabled={isRefreshingAI}
              onClick={onRefreshWithDeepSeek}
              className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer nx-solid-cta"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshingAI ? 'animate-spin' : ''}`} />
              <span>{isRefreshingAI ? 'Đang cập nhật...' : 'Cập nhật gợi ý AI'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrintReport}
            className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-sm font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <span>In / Lưu PDF</span>
          </button>
        </div>
      </div>

      {/* 4 THẺ TÓM TẮT GỌN */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Tính cách &amp; Sở thích</span>
          <strong className="text-base font-mono text-amber-700 dark:text-amber-300 mt-0.5 block">
            {report.identitySection.mbtiCode} · {report.identitySection.hollandCode}
          </strong>
        </div>
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Điểm lớp 12 / Dự kiến</span>
          <strong className="text-base font-mono text-blue-700 dark:text-blue-300 mt-0.5 block">
            {report.academicSection.grade12ComboScore > 0
              ? `${report.academicSection.grade12ComboScore}đ → ${report.academicSection.estimatedExamRange[0]}–${report.academicSection.estimatedExamRange[1]}đ`
              : 'Chưa nhập điểm'}
          </strong>
        </div>
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Ngân sách / năm</span>
          <strong className="text-base font-mono text-emerald-700 dark:text-emerald-300 mt-0.5 block">
            {report.budgetLocationSection.annualBudgetMln} triệu
          </strong>
        </div>
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 block">Khu vực học</span>
          <strong className="text-base text-slate-900 dark:text-white truncate block mt-0.5">
            {report.budgetLocationSection.locationNames}
          </strong>
        </div>
      </div>

      {/* 2. CHIẾN LƯỢC NGUYỆN VỌNG (NV1 -> NV4) ĐƯA LÊN TRỌNG TÂM */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-blue-700 text-white inline-flex items-center justify-center text-xs font-bold">1</span>
            <span>Chiến lược nguyện vọng mục tiêu (NV1 → NV4)</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs print:hidden">
            <button
              type="button"
              onClick={() => setShowGradebookDetails((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1 cursor-pointer"
            >
              {showGradebookDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showGradebookDetails ? 'Ẩn bảng điểm' : 'Xem bảng điểm 6 kỳ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAllPrograms((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-blue-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              {showAllPrograms ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showAllPrograms ? 'Ẩn phân tầng trường' : `Xem phân tầng (${mergedUniversityRows.length})`}</span>
            </button>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                <th className="py-2.5 px-3.5">NV</th>
                <th className="py-2.5 px-3.5">Trường &amp; Ngành</th>
                <th className="py-2.5 px-3.5">Mốc &amp; Lý do gợi ý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700/70">
              {report.preferenceRoadmap.map((nv) => (
                <tr key={nv.order} className="bg-white dark:bg-slate-900/60">
                  <td className="py-3 px-3.5 whitespace-nowrap">
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 font-mono text-xs font-bold">
                      NV{nv.order}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 font-semibold text-slate-900 dark:text-white">{nv.targetProgram}</td>
                  <td className="py-3 px-3.5 text-slate-600 dark:text-slate-300 leading-relaxed">{nv.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showGradebookDetails && (
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold">
                  <th className="py-2.5 px-3.5">Môn học</th>
                  <th className="py-2.5 px-3.5 text-center text-blue-700 dark:text-blue-300">TB 6 kỳ</th>
                  <th className="py-2.5 px-3.5 text-center text-emerald-700 dark:text-emerald-300">TB Lớp 12</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {gradebookSummary.subjectRows
                  .filter((r) => !r.notStudied && r.avg6Semesters !== null)
                  .map((r) => (
                    <tr key={r.key}>
                      <td className="py-2 px-3.5 font-semibold text-slate-900 dark:text-white">{r.label}</td>
                      <td className="py-2 px-3.5 text-center font-mono text-blue-700 dark:text-blue-300">{r.avg6Semesters?.toFixed(2)}</td>
                      <td className="py-2 px-3.5 text-center font-mono text-emerald-700 dark:text-emerald-300">{r.avgGrade12?.toFixed(2)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {showAllPrograms && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'all', label: 'Tất cả' },
                  { id: 'safe', label: 'An toàn' },
                  { id: 'target', label: 'Vừa sức' },
                  { id: 'reach', label: 'Thử sức' }
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTierFilter(tab.id)}
                  className={`px-3 py-1 rounded-full font-semibold border cursor-pointer ${
                    tierFilter === tab.id
                      ? 'bg-blue-700 text-white border-blue-700 nx-solid-cta'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                    <th className="py-2.5 px-3.5">Nhóm</th>
                    <th className="py-2.5 px-3.5">Trường</th>
                    <th className="py-2.5 px-3.5">Ngành</th>
                    <th className="py-2.5 px-3.5">Điểm chuẩn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {mergedUniversityRows.map((item, idx) => (
                    <tr
                      key={`${item.tier}-${item.schoolCode}-${idx}`}
                      onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                      className="hover:bg-blue-50/50 dark:hover:bg-slate-800/60 cursor-pointer"
                    >
                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${item.badgeClass}`}>{item.tierBadge}</span>
                      </td>
                      <td className="py-2.5 px-3.5 font-semibold text-slate-900 dark:text-white">{item.schoolName}</td>
                      <td className="py-2.5 px-3.5 text-slate-600 dark:text-slate-300">{item.programName}</td>
                      <td className="py-2.5 px-3.5 font-mono font-bold text-blue-700 dark:text-blue-300">{item.benchmarkDisplay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {report.universityTiers.avoidWarnings.length > 0 && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-4 py-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1.5 font-bold text-amber-800 dark:text-amber-300">
              <ShieldAlert className="w-4 h-4" />
              Lưu ý nhóm điểm cao hơn ngưỡng hiện tại:
            </span>
            {report.universityTiers.avoidWarnings.slice(0, 3).map((w, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-700 text-slate-700 dark:text-slate-200 font-medium">
                {w.schoolAndProgram} ({w.benchmarkDisplay})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* 3. 3 VIỆC LÀM NGAY (NỔI BẬT NGAY DƯỚI NV1–NV4) */}
      <section className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-200 dark:border-emerald-800 p-4 sm:p-5 space-y-2.5">
        <div className="flex items-center gap-2 text-base font-bold text-emerald-800 dark:text-emerald-300">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>3 việc cần làm ngay</span>
        </div>
        <ol className="space-y-1.5 text-sm sm:text-base text-slate-800 dark:text-slate-200 list-decimal pl-5 leading-relaxed">
          {report.immediateActions.slice(0, 3).map((act, idx) => (
            <li key={idx}>{act}</li>
          ))}
        </ol>
      </section>

      {/* 4. CÁC MỤC CHI TIẾT CÓ THỂ MỞ RỘNG (CHÂN DUNG & LỘ TRÌNH 4 CHẶNG) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 print:hidden">
        <button
          type="button"
          onClick={() => setShowIdentityDetails((v) => !v)}
          aria-expanded={showIdentityDetails}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0">
              <UserCheck className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">Chân dung tính cách &amp; nghề nghiệp phù hợp</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Xem giải thích MBTI, Holland và mức lương tham khảo</div>
            </div>
          </div>
          {showIdentityDetails ? <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />}
        </button>

        <button
          type="button"
          onClick={() => setShowTimelineDetails((v) => !v)}
          aria-expanded={showTimelineDetails}
          className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 hover:border-blue-300 text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">Lộ trình chuẩn bị 4 chặng</div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Các mốc ôn thi, nộp hồ sơ và rèn kỹ năng</div>
            </div>
          </div>
          {showTimelineDetails ? <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />}
        </button>
      </div>

      {/* MỤC MỞ RỘNG: CHÂN DUNG & NGHỀ NGHIỆP */}
      {showIdentityDetails && (
        <section className="space-y-4 pt-2 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Chi tiết chân dung &amp; nghề nghiệp phù hợp
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-3 text-sm">
              <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong className="text-blue-700 dark:text-blue-300">Tổng hợp định hướng: </strong>
                {report.identitySection.synthesisInsight}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Đam mê</span>
                  <strong className="text-xs text-blue-700 dark:text-blue-300 block mt-0.5 leading-snug break-words">
                    {report.identitySection.selfAssessment.passion}
                  </strong>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Thế mạnh</span>
                  <strong className="text-xs text-emerald-700 dark:text-emerald-300 block mt-0.5 leading-snug break-words">
                    {report.identitySection.selfAssessment.strength}
                  </strong>
                </div>
                <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">Lưu ý</span>
                  <strong className="text-xs text-amber-700 dark:text-amber-300 block mt-0.5 leading-snug break-words">
                    {report.identitySection.selfAssessment.barrier}
                  </strong>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 text-sm">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mr-1">Nhóm nổi bật:</span>
                {topHolland.map((h) => (
                  <span key={h.code} className="px-2.5 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 font-mono text-xs font-bold">
                    {h.code}: {h.score}
                  </span>
                ))}
              </div>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                {report.identitySection.hollandSummary}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(report.majorGroups[0]?.majors || []).slice(0, 4).map((mName) => (
                  <button
                    key={mName}
                    type="button"
                    onClick={() => onSelectMajorByName && onSelectMajorByName(mName)}
                    className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-700 hover:text-white border border-blue-200 dark:border-blue-800 text-xs font-semibold text-blue-700 dark:text-blue-200 cursor-pointer transition-colors"
                  >
                    {mName}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {report.recommendedCareerRoles.slice(0, 3).map((role, idx) => (
              <div key={idx} className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1">
                <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{role.roleTitle.split(' (')[0]}</div>
                <div className="text-xs font-mono font-semibold text-amber-700 dark:text-amber-300 leading-snug">{role.salaryProgression}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MỤC MỞ RỘNG: LỘ TRÌNH 4 CHẶNG */}
      {showTimelineDetails && (
        <section className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Lộ trình chuẩn bị chi tiết (4 chặng)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {report.futureTimeline.map((stage, idx) => (
              <div key={idx} className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-3.5 space-y-1.5">
                <span className="text-xs font-semibold text-blue-700 dark:text-blue-300 block">{stage.phase}</span>
                <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">{stage.title}</div>
                {stage.actions[0] && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{stage.actions[0]}</p>
                )}
                <div className="text-xs text-emerald-700 dark:text-emerald-300 flex items-start gap-1 pt-0.5 leading-snug">
                  <Target className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>{stage.expectedOutcome}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
