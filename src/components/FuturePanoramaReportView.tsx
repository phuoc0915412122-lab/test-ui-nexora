import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles,
  Printer,
  RefreshCw,
  Target,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ShieldAlert,
  Shield,
  ExternalLink,
  FileText
} from 'lucide-react';
import type {
  FuturePanoramaReport,
  GradebookAnalysisSummary
} from '../data/structuredAdmissionsCatalog';
import type { RiasecCode } from '../services/assessment/recommendationEngine';
import { getAuditedInstitution } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { getEnrichedPolicyByCode } from '../data/institutionPolicies300';
import {
  isPoliceSchoolOrMajor,
  getPoliceScreeningGuidesFor,
  buildSchoolApplicationGuide
} from '../data/admissionsApplicationGuides';
import {
  HollandHexagonRadar,
  RIASEC_HEXAGON_ORDER,
  formatCanonicalHollandCode
} from './HollandHexagonRadar';
import { CareerEPortfolioAndParentPanel } from './CareerEPortfolioAndParentPanel';
import type { StudentGradeLevel } from '../data/scientificGuidanceEnhancements';

interface FuturePanoramaReportViewProps {
  report: FuturePanoramaReport;
  gradebookSummary: GradebookAnalysisSummary;
  isRefreshingAI?: boolean;
  selectedSchoolName?: string;
  selectedSchoolCode?: string;
  selectedMajorName?: string;
  selectedComboCode?: string | null;
  selectedTargetJob?: string;
  gradeLevel?: StudentGradeLevel;
  selectedWorkValues?: string[];
  maxTuitionMln?: number | null;
  onOpenPathwaysHub?: () => void;
  onOpenAIChat?: (query: string) => void;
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
  gradeLevel = 'GRADE_12',
  selectedWorkValues = [],
  maxTuitionMln,
  onOpenPathwaysHub,
  onOpenAIChat,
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

  const riasecScoreMap = useMemo<Record<RiasecCode, number>>(() => {
    const map: Record<RiasecCode, number> = { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
    for (const item of report.identitySection.hollandBreakdown) {
      const code = item.code.toUpperCase() as RiasecCode;
      if (code in map) {
        map[code] = Math.max(0, Math.min(100, Math.round(Number(item.score) || 0)));
      }
    }
    return map;
  }, [report.identitySection.hollandBreakdown]);

  const canonicalHollandCode = useMemo(() => {
    const code = formatCanonicalHollandCode(riasecScoreMap, 3);
    return code || report.identitySection.hollandCode;
  }, [riasecScoreMap, report.identitySection.hollandCode]);

  const topHolland = useMemo(() => {
    const orderIdx = (code: string) => {
      const idx = RIASEC_HEXAGON_ORDER.indexOf(code as RiasecCode);
      return idx === -1 ? 99 : idx;
    };
    return [...report.identitySection.hollandBreakdown]
      .sort((a, b) => (b.score !== a.score ? b.score - a.score : orderIdx(a.code) - orderIdx(b.code)))
      .slice(0, 3);
  }, [report.identitySection.hollandBreakdown]);

  const activeComboLabel = selectedComboCode || report.academicSection.comboCode;
  const activeMajorLabel = selectedMajorName || report.majorGroups[0]?.majors[0] || 'Chưa chọn';
  const nv1TargetProgram = report.preferenceRoadmap[0]?.targetProgram || '';

  const isPoliceTarget = useMemo(
    () =>
      isPoliceSchoolOrMajor(selectedSchoolCode, activeMajorLabel, selectedSchoolName) ||
      isPoliceSchoolOrMajor(undefined, nv1TargetProgram, undefined),
    [selectedSchoolCode, activeMajorLabel, selectedSchoolName, nv1TargetProgram]
  );

  const matchedPoliceGuides = useMemo(() => {
    if (!isPoliceTarget) return [];
    return getPoliceScreeningGuidesFor(selectedSchoolCode, `${activeMajorLabel} ${nv1TargetProgram}`);
  }, [isPoliceTarget, selectedSchoolCode, activeMajorLabel, nv1TargetProgram]);

  const targetSchoolGuides = useMemo(() => {
    if (isPoliceTarget) return [];
    const candidateCodes = [
      selectedSchoolCode,
      ...report.universityTiers.targetGroup.map((t) => t.schoolCode),
      ...report.universityTiers.safeGroup.map((t) => t.schoolCode),
      ...report.universityTiers.reachGroup.map((t) => t.schoolCode),
    ]
      .filter((c): c is string => Boolean(c && c.trim()))
      .map((c) => c.trim().toUpperCase());

    const uniqueCodes = Array.from(new Set(candidateCodes)).slice(0, 4);
    return uniqueCodes
      .map((code) => {
        const inst = getAuditedInstitution(code);
        if (!inst) return null;
        const recs = AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === inst.code);
        const policy = getEnrichedPolicyByCode(inst.code);
        return buildSchoolApplicationGuide(inst, recs, policy);
      })
      .filter((g): g is NonNullable<typeof g> => g !== null);
  }, [isPoliceTarget, selectedSchoolCode, report.universityTiers]);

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
            {report.identitySection.mbtiCode} · {canonicalHollandCode}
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

          <div className="rounded-xl bg-[#121723] border border-slate-800 p-3.5 text-xs break-inside-avoid">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
              <div className="sm:col-span-5">
                <HollandHexagonRadar
                  scores={riasecScoreMap}
                  interactive={false}
                  compact
                />
              </div>
              <div className="sm:col-span-7 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono text-slate-400 uppercase mr-1">Mật mã Holland:</span>
                  <span className="px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 font-mono font-extrabold tracking-widest">
                    {canonicalHollandCode}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {topHolland.map((h, idx) => (
                    <span key={h.code} className="px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-500/30 text-emerald-300 font-mono font-bold">
                      #{idx + 1} {h.code}: {h.score}đ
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

        {report.preferenceRoadmap.length === 0 ? (
          <div className="rounded-xl bg-rose-950/35 border border-rose-500/45 p-4 space-y-2.5 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold text-rose-300 text-sm">
                  {report.universityTiers.avoidWarnings[0]?.schoolAndProgram ||
                    'Chưa đủ ngưỡng đảm bảo chất lượng đầu vào Đại học (TT 06/2026/TT-BGDĐT)'}
                </div>
                <p className="text-slate-200 leading-relaxed">
                  {report.universityTiers.avoidWarnings[0]?.reason ||
                    'Hệ thống tạm khóa danh sách nguyện vọng Đại học vì mức điểm hiện tại chưa đạt ngưỡng sàn tối thiểu 15,0/30,0 hoặc chưa đủ dữ liệu 3 môn.'}
                </p>
              </div>
            </div>
            {onOpenPathwaysHub && (
              <button
                type="button"
                onClick={onOpenPathwaysHub}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer transition-colors"
              >
                <span>Xem Cao đẳng, Trung cấp &amp; Hướng đi thực tế (05)</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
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
        )}

        <AnimatePresence>
          {showGradebookDetails && (
            <motion.div
              key="panorama-gradebook"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className="rounded-xl bg-[#121723] border border-slate-800 overflow-x-auto"
            >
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
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showAllPrograms && (
            <motion.div
              key="panorama-programs"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className="space-y-2"
            >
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
                    className={`relative px-2.5 py-1 rounded-full font-mono font-bold border cursor-pointer transition-colors ${
                      tierFilter === tab.id
                        ? 'bg-cyan-950 text-cyan-300 border-cyan-400/60'
                        : 'bg-[#121723] text-slate-400 border-slate-700 hover:text-slate-200'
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
                      <motion.tr
                        layout="position"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        key={`${item.tier}-${item.schoolCode}-${idx}`}
                        onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(item.schoolCode)}
                        className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                      >
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className={`px-2 py-0.5 rounded font-mono font-bold border ${item.badgeClass}`}>{item.tierBadge}</span>
                        </td>
                        <td className="py-2 px-3 font-bold text-white">{item.schoolName}</td>
                        <td className="py-2 px-3 text-slate-300">{item.programName}</td>
                        <td className="py-2 px-3 font-mono font-bold text-cyan-300">{item.benchmarkDisplay}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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

      {/* MỤC 4: VÒNG SƠ TUYỂN CÔNG AN THEO NGÀNH HOẶC HƯỚNG DẪN NỘP HỒ SƠ TỪNG TRƯỜNG */}
      {isPoliceTarget && matchedPoliceGuides.length > 0 && (
        <section className="space-y-3 break-inside-avoid">
          <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-rose-600/20 border border-rose-500/40 inline-flex items-center justify-center text-rose-400 text-xs">4</span>
            <span>Các Vòng Sơ Tuyển Công An Nhân Dân Theo Ngành</span>
          </h3>

          {matchedPoliceGuides.slice(0, 2).map((guide) => (
            <div
              key={guide.id}
              className="rounded-xl bg-[#121723] border border-rose-500/35 p-3.5 sm:p-4 space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-2.5">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Shield className="w-4 h-4 text-rose-400 shrink-0" />
                    <strong className="text-sm text-white">{guide.majorGroupTitle}</strong>
                    {guide.schoolCodes.map((sc) => (
                      <span
                        key={sc}
                        className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-500/40 font-mono text-[11px] font-bold text-rose-200"
                      >
                        {sc}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-300">
                    <strong className="text-cyan-300">Tổ hợp THPT:</strong> {guide.examCombinations.join(', ')} ·{' '}
                    <strong className="text-emerald-300">Bài thi Bộ Công an:</strong> {guide.bcaExamCodes}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2">
                {guide.rounds.map((r) => (
                  <div key={r.stepNumber} className="rounded-lg bg-[#0A0E17] border border-slate-800 p-2.5 space-y-1">
                    <div className="font-bold text-cyan-300 text-[11px] leading-snug">{r.title}</div>
                    <div className="text-[10px] font-mono text-amber-300">{r.timing}</div>
                    <div className="text-[10px] text-slate-400 leading-snug">{r.location}</div>
                    <ul className="space-y-1 pt-1 text-[11px] text-slate-200 list-disc pl-3.5 leading-snug">
                      {r.requirements.map((req, idx) => (
                        <li key={idx}>{req}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <p className="text-[11px] text-slate-200 bg-rose-950/20 border border-rose-500/25 rounded-lg px-3 py-2">
                <strong className="text-rose-300">Đặc thù ngành: </strong>
                {guide.majorSpecificNote}
              </p>
              {guide.civilTrackNote && (
                <p className="text-[11px] text-amber-200 bg-amber-950/20 border border-amber-500/30 rounded-lg px-3 py-2">
                  {guide.civilTrackNote}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {!isPoliceTarget && targetSchoolGuides.length > 0 && (
        <section className="space-y-3 break-inside-avoid">
          <h3 className="text-sm sm:text-base font-bold text-white font-mono uppercase tracking-wide flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-blue-600/20 border border-blue-500/40 inline-flex items-center justify-center text-blue-400 text-xs">4</span>
            <span>Hướng Dẫn Nộp Hồ Sơ Theo Từng Trường Mục Tiêu ({targetSchoolGuides.length} trường)</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {targetSchoolGuides.map((g) => (
              <div
                key={g.schoolCode}
                className="rounded-xl bg-[#121723] border border-slate-800 p-3.5 space-y-2.5 text-xs break-inside-avoid"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-2">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/40 font-mono font-bold text-blue-300">
                        {g.schoolCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectSchoolByCode && onSelectSchoolByCode(g.schoolCode)}
                        className="font-bold text-white hover:text-cyan-300 text-left cursor-pointer"
                      >
                        {g.schoolName}
                      </button>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-300 block">
                      {g.province} · {g.specialSectorTag}
                    </span>
                  </div>
                  <a
                    href={g.officialPortalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 rounded-lg bg-[#0A0E17] hover:bg-slate-800 border border-slate-700 text-[11px] font-mono text-cyan-300 inline-flex items-center gap-1 shrink-0 print:hidden"
                  >
                    <span>Cổng trường</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <ol className="space-y-1.5 text-[11px] text-slate-200 leading-relaxed">
                  {g.steps.slice(0, 3).map((st) => (
                    <li key={st.order} className="rounded-lg bg-[#0A0E17] border border-slate-800/90 p-2">
                      <div className="font-bold text-cyan-300">{st.title}</div>
                      <div className="text-[10px] font-mono text-slate-400 break-all">{st.channel}</div>
                      <p className="text-slate-300 mt-0.5">{st.details}</p>
                    </li>
                  ))}
                </ol>

                <div className="text-[11px] text-slate-300 bg-[#0A0E17] border border-slate-800 rounded-lg p-2 space-y-1">
                  <div className="font-mono font-bold text-amber-300 flex items-center gap-1">
                    <FileText className="w-3 h-3" />
                    <span>Giấy tờ trọng tâm:</span>
                  </div>
                  <p className="leading-snug">{g.requiredDocuments.slice(0, 4).join(' · ')}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <CareerEPortfolioAndParentPanel
        studentName={report.studentName}
        gradeLevel={gradeLevel}
        selectedWorkValues={selectedWorkValues}
        hollandCode={canonicalHollandCode}
        mbtiType={report.identitySection.mbtiCode}
        majorName={activeMajorLabel}
        comboCode={activeComboLabel}
        candidateScore30={report.academicSection.grade12ComboScore}
        referenceCutoff30={(() => {
          const parsed = parseFloat(String(mergedUniversityRows[0]?.benchmarkDisplay || ''));
          return Number.isFinite(parsed) && parsed <= 30 ? parsed : undefined;
        })()}
        schoolCode={selectedSchoolCode || mergedUniversityRows[0]?.schoolCode}
        schoolName={selectedSchoolName || mergedUniversityRows[0]?.schoolName}
        maxTuitionMln={maxTuitionMln}
        onOpenPathwaysHub={onOpenPathwaysHub}
        onOpenAIChat={onOpenAIChat}
      />
    </div>
  );
};
