import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Printer,
  RefreshCw,
  Target,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert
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
      badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500/40'
    }));
    const target = report.universityTiers.targetGroup.map((item) => ({
      ...item,
      tier: 'target' as const,
      tierBadge: 'Vừa sức',
      badgeClass: 'bg-blue-950 text-blue-300 border-blue-500/40'
    }));
    const reach = report.universityTiers.reachGroup.map((item) => ({
      ...item,
      tier: 'reach' as const,
      tierBadge: 'Thử sức',
      badgeClass: 'bg-purple-950 text-purple-300 border-purple-500/40'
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
    <div className="rounded-3xl border border-cyan-500/40 bg-gradient-to-b from-[#0D1322] via-[#0A0E18] to-[#080B12] p-5 sm:p-6 shadow-2xl space-y-5 text-slate-100">
      {/* HEADER TINH GỌN + THANH CHỈ SỐ CỐT LÕI */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              HỒ SƠ TUYỂN SINH 1 TRANG
            </span>
            <span className="text-xs font-mono text-slate-400">{report.reportDate}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
            {report.studentName} — {activeMajorLabel} ({activeComboLabel})
          </h2>
          {selectedSchoolName && (
            <p className="text-xs sm:text-sm text-emerald-300 font-semibold">
              Trường mục tiêu: {selectedSchoolName}{selectedSchoolCode ? ` [${selectedSchoolCode}]` : ''}
              {selectedTargetJob ? ` · Nghề nghiệp: ${selectedTargetJob}` : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {onRefreshWithDeepSeek && (
            <button
              type="button"
              disabled={isRefreshingAI}
              onClick={onRefreshWithDeepSeek}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAI ? 'animate-spin' : ''}`} />
              <span>{isRefreshingAI ? 'Đang làm mới...' : 'Làm mới AI'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handlePrintReport}
            className="px-3.5 py-2 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-cyan-400" />
            <span>In / Lưu PDF</span>
          </button>
        </div>
      </div>

      {/* 4 THẺ CHỈ SỐ TÓM TẮT */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
        <div className="rounded-xl bg-[#121723] border border-slate-800 p-3">
          <span className="font-mono text-slate-400 block">MBTI × Holland</span>
          <strong className="text-sm font-mono text-amber-300">
            {report.identitySection.mbtiCode} · {report.identitySection.hollandCode}
          </strong>
        </div>
        <div className="rounded-xl bg-[#121723] border border-slate-800 p-3">
          <span className="font-mono text-slate-400 block">Điểm 12 / Dự kiến THPT</span>
          <strong className="text-sm font-mono text-cyan-300">
            {report.academicSection.grade12ComboScore > 0
              ? `${report.academicSection.grade12ComboScore}đ → ${report.academicSection.estimatedExamRange[0]}–${report.academicSection.estimatedExamRange[1]}đ`
              : 'Chưa nhập đủ điểm'}
          </strong>
        </div>
        <div className="rounded-xl bg-[#121723] border border-slate-800 p-3">
          <span className="font-mono text-slate-400 block">Ngân sách / năm</span>
          <strong className="text-sm font-mono text-emerald-300">
            {report.budgetLocationSection.annualBudgetMln} triệu
          </strong>
        </div>
        <div className="rounded-xl bg-[#121723] border border-slate-800 p-3">
          <span className="font-mono text-slate-400 block">Khu vực học</span>
          <strong className="text-sm text-white truncate block">
            {report.budgetLocationSection.locationNames}
          </strong>
        </div>
      </div>

      {/* MỤC 1: CHÂN DUNG & NGHỀ NGHIỆP */}
      <section className="space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-blue-600/20 border border-blue-500/40 inline-flex items-center justify-center text-blue-400 text-xs">1</span>
          <span>Chân dung &amp; Nghề nghiệp Phù hợp</span>
        </h3>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div className="rounded-xl bg-[#121723] border border-slate-800 p-3.5 space-y-2.5 text-xs">
            <p className="text-slate-200 leading-relaxed">
              <strong className="text-cyan-300">Định hướng: </strong>
              {report.identitySection.synthesisInsight}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="p-2 rounded-lg bg-[#0A0E17] border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">ĐAM MÊ</span>
                <strong className="text-blue-300 block leading-snug break-words" title={report.identitySection.selfAssessment.passion}>
                  {report.identitySection.selfAssessment.passion}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-[#0A0E17] border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">THẾ MẠNH</span>
                <strong className="text-emerald-300 block leading-snug break-words" title={report.identitySection.selfAssessment.strength}>
                  {report.identitySection.selfAssessment.strength}
                </strong>
              </div>
              <div className="p-2 rounded-lg bg-[#0A0E17] border border-slate-800">
                <span className="text-[10px] text-slate-400 block font-mono">LƯU Ý</span>
                <strong className="text-amber-300 block leading-snug break-words" title={report.identitySection.selfAssessment.barrier}>
                  {report.identitySection.selfAssessment.barrier}
                </strong>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-[#121723] border border-slate-800 p-3.5 space-y-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-slate-400 uppercase mr-1">Top Holland:</span>
              {topHolland.map((h) => (
                <span key={h.code} className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 font-mono font-bold">
                  {h.code}: {h.score}
                </span>
              ))}
            </div>
            <p className="text-slate-300 leading-relaxed">
              {report.identitySection.hollandSummary}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(report.majorGroups[0]?.majors || []).slice(0, 4).map((mName) => (
                <button
                  key={mName}
                  type="button"
                  onClick={() => onSelectMajorByName && onSelectMajorByName(mName)}
                  className="px-2 py-1 rounded-md bg-blue-950/70 hover:bg-blue-600 border border-blue-500/40 text-xs font-semibold text-white cursor-pointer"
                >
                  {mName}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {report.recommendedCareerRoles.slice(0, 3).map((role, idx) => (
            <div key={idx} className="rounded-xl bg-[#121723] border border-slate-800 p-3 space-y-1">
              <div className="text-xs font-bold text-white leading-snug">{role.roleTitle.split(' (')[0]}</div>
              <div className="text-[11px] font-mono text-amber-300 leading-snug">{role.salaryProgression}</div>
            </div>
          ))}
        </div>
      </section>

      {/* MỤC 2: CHIẾN LƯỢC NGUYỆN VỌNG & BẢNG ĐIỂM */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-cyan-600/20 border border-cyan-500/40 inline-flex items-center justify-center text-cyan-400 text-xs">2</span>
            <span>Chiến lược Nguyện vọng (NV1 → NV4)</span>
          </h3>
          <div className="flex flex-wrap items-center gap-2 text-xs print:hidden">
            <button
              type="button"
              onClick={() => setShowGradebookDetails((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-300 flex items-center gap-1 cursor-pointer"
            >
              {showGradebookDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showGradebookDetails ? 'Ẩn bảng điểm' : 'Bảng điểm 6 kỳ'}</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAllPrograms((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 flex items-center gap-1 cursor-pointer"
            >
              {showAllPrograms ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              <span>{showAllPrograms ? 'Ẩn phân tầng' : `Xem phân tầng (${mergedUniversityRows.length})`}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#121723] border border-cyan-500/30 overflow-hidden">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono">
                <th className="py-2 px-3">NV</th>
                <th className="py-2 px-3">Trường &amp; Ngành</th>
                <th className="py-2 px-3">Mốc &amp; Lý do</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {report.preferenceRoadmap.map((nv) => (
                <tr key={nv.order}>
                  <td className="py-2 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
                      NV{nv.order}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-bold text-white">{nv.targetProgram}</td>
                  <td className="py-2 px-3 text-slate-300 leading-relaxed">{nv.rationale}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {showGradebookDetails && (
          <div className="rounded-xl bg-[#121723] border border-slate-800 overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs font-mono">
              <thead>
                <tr className="bg-[#182032] border-b border-slate-700 text-slate-300">
                  <th className="py-2 px-3 font-sans">Môn học</th>
                  <th className="py-2 px-3 text-center text-cyan-300">TB 6 kỳ</th>
                  <th className="py-2 px-3 text-center text-emerald-300">TB Lớp 12</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {gradebookSummary.subjectRows
                  .filter((r) => !r.notStudied && r.avg6Semesters !== null)
                  .map((r) => (
                    <tr key={r.key}>
                      <td className="py-1.5 px-3 font-sans font-bold text-white">{r.label}</td>
                      <td className="py-1.5 px-3 text-center text-cyan-300">{r.avg6Semesters?.toFixed(2)}</td>
                      <td className="py-1.5 px-3 text-center text-emerald-300">{r.avgGrade12?.toFixed(2)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {showAllPrograms && (
          <div className="space-y-2">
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
                  className={`px-2.5 py-1 rounded-full font-mono font-bold border cursor-pointer ${
                    tierFilter === tab.id
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-400/60'
                      : 'bg-[#121723] text-slate-400 border-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="rounded-xl border border-slate-800 bg-[#121723] overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#182032] border-b border-slate-700 text-slate-300 font-mono">
                    <th className="py-2 px-3">Tầng</th>
                    <th className="py-2 px-3">Trường</th>
                    <th className="py-2 px-3">Ngành</th>
                    <th className="py-2 px-3">Điểm chuẩn</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {mergedUniversityRows.map((item, idx) => (
                    <tr
                      key={`${item.tier}-${item.schoolCode}-${idx}`}
                      onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                      className="hover:bg-slate-800/40 cursor-pointer"
                    >
                      <td className="py-2 px-3 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded font-mono font-bold border ${item.badgeClass}`}>{item.tierBadge}</span>
                      </td>
                      <td className="py-2 px-3 font-bold text-white">{item.schoolName}</td>
                      <td className="py-2 px-3 text-slate-300">{item.programName}</td>
                      <td className="py-2 px-3 font-mono font-bold text-cyan-300">{item.benchmarkDisplay}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {report.universityTiers.avoidWarnings.length > 0 && (
          <div className="rounded-xl border border-red-500/30 bg-red-950/20 px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-bold text-red-300">
              <ShieldAlert className="w-3.5 h-3.5" />
              Lưu ý điểm cao:
            </span>
            {report.universityTiers.avoidWarnings.slice(0, 3).map((w, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded bg-red-950/60 border border-red-500/30 text-slate-200">
                {w.schoolAndProgram} ({w.benchmarkDisplay})
              </span>
            ))}
          </div>
        )}
      </section>

      {/* MỤC 3: LỘ TRÌNH & 3 VIỆC LÀM NGAY */}
      <section className="space-y-3">
        <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
          <span className="w-6 h-6 rounded-md bg-emerald-600/20 border border-emerald-500/40 inline-flex items-center justify-center text-emerald-400 text-xs">3</span>
          <span>Lộ trình &amp; 3 Việc Làm Ngay</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {report.futureTimeline.map((stage, idx) => (
            <div key={idx} className="rounded-xl bg-[#121723] border border-slate-800 p-3 space-y-1.5">
              <span className="text-[10px] font-mono text-blue-300 font-bold block">{stage.phase}</span>
              <div className="text-xs font-bold text-white leading-snug">{stage.title}</div>
              {stage.actions[0] && (
                <p className="text-[11px] text-slate-300 leading-relaxed">{stage.actions[0]}</p>
              )}
              <div className="text-[11px] text-emerald-300 flex items-start gap-1 pt-0.5 leading-snug">
                <Target className="w-3 h-3 shrink-0 mt-0.5" />
                <span>{stage.expectedOutcome}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-emerald-950/30 border border-emerald-500/40 p-3.5 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300 font-mono uppercase">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>3 Việc làm ngay</span>
          </div>
          <ol className="space-y-1 text-xs text-slate-200 list-decimal pl-5 leading-relaxed">
            {report.immediateActions.slice(0, 3).map((act, idx) => (
              <li key={idx}>{act}</li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
};
