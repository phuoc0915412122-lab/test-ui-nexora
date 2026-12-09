import React, { useEffect, useMemo, useState } from 'react';
import {
  Printer,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  FuturePanoramaReport,
  GradebookAnalysisSummary,
} from '../../data/structuredAdmissionsCatalog';
import type { RiasecCode } from '../../services/assessment/recommendationEngine';
import type { StudentGradeLevel } from '../../data/scientificGuidanceEnhancements';
import { HollandHexagonRadar } from '../shared/HollandHexagonRadar';
import { formatCanonicalHollandCode } from '../../utils/riasecHelpers';
import { CareerEPortfolioAndParentPanel } from './CareerEPortfolioAndParentPanel';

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
  onSelectSchoolByCode?: (schoolCode: string, campusId?: string) => void;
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
  onSelectSchoolByCode,
}) => {
  const [tierFilter, setTierFilter] = useState<'all' | 'safe' | 'target' | 'reach'>('all');

  const tierCounts = useMemo(() => {
    const safe = report.universityTiers.safeGroup.length;
    const target = report.universityTiers.targetGroup.length;
    const reach = report.universityTiers.reachGroup.length;
    return {
      all: safe + target + reach,
      safe,
      target,
      reach,
    };
  }, [report.universityTiers]);

  useEffect(() => {
    setTierFilter('all');
  }, [report.universityTiers]);

  const mergedUniversityRows = useMemo(() => {
    const safe = report.universityTiers.safeGroup.map((item) => ({
      ...item,
      tier: 'safe' as const,
      tierBadge: 'An toàn',
      badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
    }));
    const target = report.universityTiers.targetGroup.map((item) => ({
      ...item,
      tier: 'target' as const,
      tierBadge: 'Vừa sức',
      badgeClass: 'bg-surface-tint text-brand-deep border-brand-tint',
    }));
    const reach = report.universityTiers.reachGroup.map((item) => ({
      ...item,
      tier: 'reach' as const,
      tierBadge: 'Thử sức',
      badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]',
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

  const displayMajor = selectedMajorName || report.majorGroups[0]?.majors[0] || 'Ngành mục tiêu';

  return (
    <div className="space-y-6 text-xs text-[#0F172A]">
      {/* Report Banner Header */}
      <div
        className="rounded-[2px] border border-brand-deep text-white p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/85 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Báo Cáo Toàn Cảnh Tương Lai 360° · {report.reportDate}</span>
          </div>
          <h3 className="text-lg sm:text-xl font-extrabold mt-0.5">
            Hồ sơ: {report.studentName} — {displayMajor}
          </h3>
          <p className="text-[11px] text-white/85 mt-0.5">
            Nguồn phân tích: {report.generatedBy}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          {onRefreshWithDeepSeek && (
            <button
              type="button"
              onClick={onRefreshWithDeepSeek}
              disabled={isRefreshingAI}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] bg-white text-brand-deep hover:bg-[#F8FAFC] font-bold text-xs cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingAI ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{isRefreshingAI ? 'Đang làm mới AI...' : 'Làm mới phân tích (DeepSeek · Groq AI)'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border border-white/40 text-white hover:bg-white/15 font-bold text-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>In hồ sơ (PDF)</span>
          </button>
        </div>
      </div>

      {/* Section 1: Identity & Holland Hexagon */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-[2px] border border-hairline bg-white p-4 space-y-3">
          <div className="text-xs font-extrabold uppercase text-brand-deep border-b border-hairline pb-2">
            1. Chân dung Năng lực &amp; Giao thoa Tâm lý
          </div>
          <div className="grid grid-cols-2 border border-brand-tint rounded-[2px] divide-x divide-brand-tint bg-surface-tint">
            <div className="p-2.5">
              <span className="text-[11px] text-[#475569] block">MBTI</span>
              <span className="font-mono font-extrabold text-sm text-brand-deep">
                {report.identitySection.mbtiCode}
              </span>
              <div className="text-[11px] text-[#0F172A] font-semibold mt-0.5">
                {report.identitySection.mbtiTitle}
              </div>
            </div>
            <div className="p-2.5">
              <span className="text-[11px] text-[#475569] block">Mã Holland</span>
              <span className="font-mono font-extrabold text-sm text-brand-deep">
                {canonicalHollandCode}
              </span>
              <div className="text-[11px] text-[#0F172A] font-semibold mt-0.5">
                Tổ hợp {report.academicSection.comboCode}
              </div>
            </div>
          </div>
          <p className="text-[#334155] leading-relaxed">{report.identitySection.synthesisInsight}</p>
          <div className="p-3 rounded-[2px] bg-[#F8FAFC] border border-hairline space-y-1">
            <div><strong>Điểm mạnh:</strong> {report.identitySection.selfAssessment.strength}</div>
            <div><strong>Rào cản cần hóa giải:</strong> {report.identitySection.selfAssessment.barrier}</div>
            <div>
              <strong>Dự báo điểm tổ hợp {report.academicSection.comboCode}:</strong>{' '}
              <span className="font-mono font-bold text-brand-deep tabular-nums">
                {report.academicSection.grade12ComboScore}đ (Thi THPT ước đạt {report.academicSection.estimatedExamRange[0]}–{report.academicSection.estimatedExamRange[1]}đ)
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <HollandHexagonRadar
            scores={riasecScoreMap}
            title="Biểu đồ Lục giác Holland RIASEC của bạn"
            subtitle={report.identitySection.hollandSummary}
          />
        </div>
      </div>

      {/* Section 2: Recommended Major Groups & Roles */}
      <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
        <div className="px-4 sm:px-5 py-3 bg-[#F8FAFC] border-b border-hairline text-xs font-extrabold uppercase text-brand-deep">
          2. Nhóm ngành đề xuất &amp; Vai trò nghề nghiệp ({selectedTargetJob || report.recommendedCareerRoles[0]?.roleTitle || 'Định hướng chính'})
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 border-b border-hairline divide-y md:divide-y-0 md:divide-x divide-hairline">
          {report.majorGroups.map((g) => (
            <div key={g.priorityLabel} className="p-4 space-y-2">
              <div className="font-bold text-brand-deep">{g.priorityLabel}</div>
              <div className="flex flex-wrap gap-1.5">
                {g.majors.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSelectMajorByName?.(m)}
                    className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint hover:bg-surface-subhead text-brand-deep font-semibold text-[11px] cursor-pointer"
                  >
                    {m}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-[#334155] leading-relaxed">{g.whyFit}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 -mr-[1px] -mb-[1px]">
          {report.recommendedCareerRoles.slice(0, 4).map((role) => (
            <div key={role.roleTitle} className="p-3.5 border-r border-b border-hairline space-y-1">
              <div className="font-bold text-[#0F172A]">{role.roleTitle}</div>
              <div className="text-[11px] font-semibold text-[#166534]">{role.salaryProgression}</div>
              <p className="text-[11px] text-[#475569] leading-relaxed">{role.dailyWorkSnapshot}</p>
            </div>
          ))}
          </div>
        </div>
      </div>

      {/* Section 3: University Tiers Table */}
      <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white">
        <div className="px-4 py-2.5 bg-brand text-white flex flex-wrap items-center justify-between gap-2">
          <span className="font-extrabold uppercase tracking-wide flex items-center gap-1.5">
            <Target className="w-4 h-4" aria-hidden="true" />
            <span>3. Phân tầng Trường Đại học &amp; Chiến lược Nguyện vọng</span>
          </span>
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: 'all', label: `Tất cả (${tierCounts.all})` },
                { id: 'safe', label: `An toàn (${tierCounts.safe})` },
                { id: 'target', label: `Vừa sức (${tierCounts.target})` },
                { id: 'reach', label: `Thử sức (${tierCounts.reach})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTierFilter(f.id)}
                className={`px-2 py-0.5 rounded-[2px] text-[11px] font-bold cursor-pointer ${
                  tierFilter === f.id ? 'bg-white text-brand-deep' : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div className="px-4 py-2 bg-[#F8FAFC] border-b border-hairline text-[11px] text-[#475569] flex flex-wrap items-center justify-between gap-2">
          <span>
            Phạm vi lọc: <strong className="text-[#0F172A]">{report.budgetLocationSection.locationNames}</strong> · Học phí tối đa:{' '}
            <strong className="text-[#0F172A]">{report.budgetLocationSection.annualBudgetMln} tr/năm</strong>
          </span>
          {selectedMajorName && (
            <span>
              Ngành: <strong className="text-[#0F172A]">{selectedMajorName}</strong>
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="nx-portal-table">
            <thead>
              <tr>
                <th>Phân tầng</th>
                <th>Trường Đại học</th>
                <th>Địa điểm</th>
                <th>Ngành / Chương trình</th>
                <th>Điểm chuẩn</th>
                <th>Học phí</th>
              </tr>
            </thead>
            <tbody>
              {mergedUniversityRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 px-4 text-[#475569]">
                    {tierCounts.all > 0 ? (
                      <div className="space-y-2">
                        <div>Không có trường nào thuộc nhóm phân tầng đang chọn.</div>
                        <button
                          type="button"
                          onClick={() => setTierFilter('all')}
                          className="px-3 py-1 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer"
                        >
                          Xem tất cả phân tầng ({tierCounts.all})
                        </button>
                      </div>
                    ) : (
                      <span>
                        Chưa có trường đào tạo ngành <strong>{displayMajor}</strong> phù hợp với khu vực ({report.budgetLocationSection.locationNames}) và ngân sách hiện tại — bạn có thể đổi tỉnh/khu vực hoặc tăng mức học phí ở mục 5.3 phía trên.
                      </span>
                    )}
                  </td>
                </tr>
              ) : (
                mergedUniversityRows.map((row, idx) => (
                  <tr key={`${row.schoolCode}-${row.campusId || ''}-${idx}`}>
                    <td>
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-bold ${row.badgeClass}`}>
                        {row.tierBadge}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => onSelectSchoolByCode?.(row.schoolCode, row.campusId)}
                        className="font-bold text-[#004A99] hover:underline cursor-pointer text-left"
                      >
                        [{row.schoolCode}] {row.schoolName}
                      </button>
                    </td>
                    <td className="text-[#334155] whitespace-nowrap font-medium">{row.city || '—'}</td>
                    <td className="font-medium text-[#0F172A]">{row.programName}</td>
                    <td className="font-mono font-bold text-[#004A99] tabular-nums whitespace-nowrap">
                      {row.benchmarkDisplay}
                    </td>
                    <td className="text-[#334155] whitespace-nowrap">{row.tuitionDisplay}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 4: Preference Roadmap & 4-Stage Curricula Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-hairline text-xs font-extrabold uppercase text-brand-deep">
            4. Thứ tự Nguyện vọng Đề xuất (Nguyện vọng 1 – 4)
          </div>
          <div className="divide-y divide-hairline">
            {report.preferenceRoadmap.map((nv) => (
              <div key={nv.order} className="p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-brand-deep">
                    Nguyện vọng {nv.order}: {nv.targetProgram}
                  </span>
                  <span className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-[#93C5FD] text-brand-deep text-[10px] font-bold">
                    {nv.tierLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#334155] leading-relaxed">{nv.rationale}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-hairline text-xs font-extrabold uppercase text-brand-deep">
            5. Lộ trình Học tập &amp; Sự nghiệp (4 Giai đoạn)
          </div>
          <div className="divide-y divide-hairline">
            {report.futureTimeline.map((stage) => (
              <div key={stage.phase} className="p-3.5 space-y-1">
                <div className="font-bold text-brand-deep">
                  {stage.phase} — {stage.title}
                </div>
                <p className="text-[11px] text-[#334155]">{stage.expectedOutcome}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 5: Immediate Actions */}
      <div className="rounded-[2px] border border-[#93C5FD] bg-surface-tint p-4 space-y-2">
        <div className="font-extrabold text-brand-deep uppercase flex items-center gap-1.5">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Việc cần làm ngay tuần này</span>
        </div>
        <ul className="list-disc pl-5 space-y-1 text-[#0F172A]">
          {report.immediateActions.map((act) => (
            <li key={act}>{act}</li>
          ))}
        </ul>
      </div>

      {/* Section 6: E-Portfolio, Conflict Diagnostics & Parent Discussion */}
      <CareerEPortfolioAndParentPanel
        studentName={report.studentName}
        gradeLevel={gradeLevel}
        selectedWorkValues={selectedWorkValues}
        hollandCode={canonicalHollandCode}
        mbtiType={report.identitySection.mbtiCode}
        majorName={displayMajor}
        comboCode={selectedComboCode || report.academicSection.comboCode}
        candidateScore30={gradebookSummary.grade12ComboScore}
        referenceCutoff30={null}
        schoolCode={selectedSchoolCode}
        schoolName={selectedSchoolName}
        maxTuitionMln={maxTuitionMln}
        onOpenPathwaysHub={onOpenPathwaysHub}
        onOpenAIChat={onOpenAIChat}
      />
    </div>
  );
};
