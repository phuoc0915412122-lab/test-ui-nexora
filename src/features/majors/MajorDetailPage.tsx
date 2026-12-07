import React, { useMemo, useState } from 'react';
import { ArrowLeft, DollarSign, ShieldCheck, TrendingUp } from 'lucide-react';
import {
  getMajorAdmissionRecords,
  resolveCatalogMajorByKey,
} from '../../services/careerCatalog';
import { resolveAuditedCareerProspects } from '../../services/careerProspectsService';
import { resolveWorkConditionsAndPhysicalReqs } from '../../data/scientificGuidanceEnhancements';
import { getAuditedInstitution } from '../../data/auditedInstitutionsData';
import { resolveThreeYearCutoffs } from '../../data/historicalCutoffs3Years';
import { formatAdmissionMethod } from '../../utils/admissionsFormatters';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';

interface MajorDetailPageProps {
  majorCodeOrKey: string;
  onBack: () => void;
  onSelectSchool: (code: string, majorName?: string) => void;
  onCalculateScore: (recordId: string) => void;
}

export const MajorDetailPage: React.FC<MajorDetailPageProps> = ({
  majorCodeOrKey,
  onBack,
  onSelectSchool,
  onCalculateScore,
}) => {
  const [visibleCount, setVisibleCount] = useState(50);
  const major = useMemo(() => resolveCatalogMajorByKey(majorCodeOrKey), [majorCodeOrKey]);
  const records = useMemo(
    () =>
      major
        ? getMajorAdmissionRecords(major.isOfficialCode && /^\d{7}$/.test(major.codeTT09) ? major.codeTT09 : major.name)
        : [],
    [major]
  );

  if (!major) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-10">
        <EmptyStateBanner
          variant="error"
          title={`Không tìm thấy ngành "${majorCodeOrKey}"`}
          description="Mã ngành chưa khớp danh mục TT 09/TT 74."
          actionLabel="Quay lại Danh mục ngành"
          onAction={onBack}
        />
      </div>
    );
  }

  const prospects = resolveAuditedCareerProspects(major.name, major.institutionCodes?.[0] || '');
  const workCond = resolveWorkConditionsAndPhysicalReqs(major.name);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-5 text-xs text-[#0F172A]">
      <div className="flex items-center justify-between pb-3 border-b border-[#D8DDE2]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-bold text-brand-deep hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay lại Danh mục ngành</span>
        </button>
        <span className="font-mono text-[#475569]">Mã TT 09: {major.codeTT09}</span>
      </div>

      <div
        className="rounded-[2px] text-white p-5 space-y-2"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2.5 py-0.5 rounded-[2px] bg-white text-brand-deep font-mono font-extrabold">
            {major.codeTT09}
          </span>
          {major.codeTT74 && (
            <span className="px-2.5 py-0.5 rounded-[2px] bg-white/15 border border-white/30 font-mono font-semibold">
              TT 74: {major.codeTT74}
            </span>
          )}
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold">{major.name}</h1>
        <p className="text-white/85 max-w-3xl">{prospects.prospectSummary}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 border border-hairline rounded-[2px] bg-white divide-y md:divide-y-0 md:divide-x divide-hairline">
        <div className="p-4 space-y-1">
          <div className="font-bold text-brand-deep flex items-center gap-1.5">
            <DollarSign className="w-4 h-4" aria-hidden="true" />
            <span>Mức lương khởi điểm tham khảo</span>
          </div>
          <div className="text-base font-extrabold text-[#166534]">{prospects.salaryRange.fresher}</div>
          <p className="text-[11px] text-[#475569]">{prospects.sectorTitle}</p>
        </div>

        <div className="p-4 space-y-1">
          <div className="font-bold text-brand-deep flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
            <span>Vị trí việc làm tiêu biểu</span>
          </div>
          <div className="flex flex-wrap gap-1 pt-1">
            {prospects.directlyRelatedJobs.slice(0, 4).map((j) => (
              <span key={j} className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold">
                {j}
              </span>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-1">
          <div className="font-bold text-brand-deep flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Điều kiện môi trường &amp; thể chất</span>
          </div>
          <p className="text-[11px] text-[#334155] leading-relaxed">{workCond.workEnvironment}</p>
        </div>
      </div>

      <PortalTable dense title={`CÁC TRƯỜNG ĐẠI HỌC TUYỂN SINH NGÀNH ${major.name.toUpperCase()} (${records.length} BẢN GHI)`}>
        <thead>
          <tr>
            <th>Trường Đại học</th>
            <th>Tên chương trình công bố</th>
            <th>Phương thức</th>
            <th>Tổ hợp</th>
            <th className="text-right">2024</th>
            <th className="text-right">2025</th>
            <th className="text-right">2026</th>
            <th className="text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {records.slice(0, visibleCount).map((r) => {
            const inst = getAuditedInstitution(r.institution_code);
            const threeYr = resolveThreeYearCutoffs(r, inst);
            const cellClass = (c: typeof threeYr.year2026) =>
              `text-right font-mono tabular-nums whitespace-nowrap ${
                c.kind === 'exact'
                  ? c.isLatest
                    ? 'font-extrabold text-brand-deep'
                    : 'font-normal text-[#475569]'
                  : 'font-normal text-[#94A3B8]'
              }`;
            return (
              <tr key={r.record_id}>
                <td>
                  <button
                    type="button"
                    onClick={() => onSelectSchool(r.institution_code, r.audited_major_name)}
                    className="font-bold text-brand-deep hover:underline text-left cursor-pointer"
                  >
                    [{r.institution_code}] {inst?.official_name || r.institution_code}
                  </button>
                </td>
                <td>{r.audited_major_name}</td>
                <td>{formatAdmissionMethod(r.method_id)}</td>
                <td className="font-mono text-brand-deep font-semibold">
                  {(r.subject_combinations || []).join(', ')}
                </td>
                <td title={threeYr.year2024.note} className={cellClass(threeYr.year2024)}>
                  {threeYr.year2024.display}
                </td>
                <td title={threeYr.year2025.note} className={cellClass(threeYr.year2025)}>
                  {threeYr.year2025.display}
                </td>
                <td title={threeYr.year2026.note} className={cellClass(threeYr.year2026)}>
                  {threeYr.year2026.display}
                </td>
                <td className="text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onCalculateScore(r.record_id)}
                    className="px-2.5 py-1 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer"
                  >
                    Tính điểm
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </PortalTable>

      {records.length > visibleCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + 50)}
            className="px-4 py-2 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
          >
            Xem thêm trường tuyển sinh ({visibleCount}/{records.length})
          </button>
        </div>
      )}
    </div>
  );
};
