import React, { useMemo, useState } from 'react';
import { ArrowRight, Bookmark, Building2, MapPin, Search } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { SORTED_PROVINCES_34 } from '../../services/unifiedSearchEngine';
import {
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
  filterCampusDirectoryEntries,
  resolveTuitionRepresentativeAnnualMln,
} from '../../utils/campusDirectoryEntries';
import { getEnrichedPolicyByCode } from '../../data/institutionPolicies300';
import { summarizeSchoolPrograms } from '../../utils/schoolProgramStats';
import {
  formatSectorName,
  resolveInstitutionCategoryBadge,
} from '../../utils/admissionsFormatters';
import { getSchoolTuitionEstimate } from '../../utils/tuitionProfileResolver';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalBadge } from '../../ui/PortalBadge';
import { ExpandableText } from '../../ui/ExpandableText';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { Reveal } from '../../ui/motion/Reveal';

interface SchoolsDirectoryPageProps {
  savedCodes: string[];
  onToggleSave: (code: string) => void;
  onSelectSchool: (code: string, campusId?: string) => void;
}

export const SchoolsDirectoryPage: React.FC<SchoolsDirectoryPageProps> = ({
  savedCodes,
  onToggleSave,
  onSelectSchool,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sectorFilter, setSectorFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>('ALL');
  const [tuitionBandFilter, setTuitionBandFilter] = useState<
    'ALL' | 'FREE' | 'UNDER_20' | 'FROM_20_TO_35' | 'OVER_35'
  >('ALL');
  const [supportOnlyFilter, setSupportOnlyFilter] = useState(false);
  const [showMergedOrDuplicate, setShowMergedOrDuplicate] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);

  const sectorOptions = useMemo(() => {
    const s = new Set(AUDITED_INSTITUTIONS_300.map((u) => u.primary_sector).filter(Boolean));
    return ['All', ...Array.from(s).sort()];
  }, []);

  const programCountsMap = useMemo(() => {
    const map = new Map<string, ReturnType<typeof summarizeSchoolPrograms>>();
    const grouped = new Map<string, typeof AUDITED_MAJOR_METHOD_SCORING_DB>();
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (!grouped.has(r.institution_code)) grouped.set(r.institution_code, []);
      grouped.get(r.institution_code)!.push(r);
    }
    for (const u of AUDITED_INSTITUTIONS_300) {
      map.set(u.code, summarizeSchoolPrograms(grouped.get(u.code) || []));
    }
    return map;
  }, []);

  const filteredUniversities = useMemo(() => {
    const entries = filterCampusDirectoryEntries({
      searchQuery: searchTerm,
      location: locationFilter === 'All' ? undefined : locationFilter,
      region: regionFilter,
      sector: sectorFilter === 'All' ? undefined : sectorFilter,
      statusCategory: statusFilter === 'All' ? undefined : statusFilter,
      includeMergedOrDuplicate: showMergedOrDuplicate,
    });
    return entries.filter((entry) => {
      const u = entry.institution;
      const tp = getSchoolTuitionEstimate(u);
      const repMln = resolveTuitionRepresentativeAnnualMln(entry);
      if (tuitionBandFilter !== 'ALL') {
        if (tuitionBandFilter === 'FREE' && !(tp.isSpecial || repMln === 0)) return false;
        if (tuitionBandFilter === 'UNDER_20' && (tp.isSpecial || repMln <= 0 || repMln > 20)) return false;
        if (tuitionBandFilter === 'FROM_20_TO_35' && (tp.isSpecial || repMln <= 20 || repMln > 35)) return false;
        if (tuitionBandFilter === 'OVER_35' && (tp.isSpecial || repMln <= 35)) return false;
      }
      if (supportOnlyFilter) {
        const policy = getEnrichedPolicyByCode(entry.institutionCode);
        const branchMeta = `${entry.tuitionTextOverride || ''} ${entry.shortBranchLabel || ''} ${entry.branchCutoffSummary || ''} ${tp.text}`;
        const hasRegionalOrBranchSupport = /giảm|hỗ trợ|miễn|hậu tố [hs]|quảng ninh|vĩnh long|đbscl/i.test(branchMeta);
        const hasVerifiedScholarship = Boolean(policy?.scholarships && policy.scholarships.length > 0);
        if (!tp.isSpecial && !hasRegionalOrBranchSupport && !hasVerifiedScholarship) {
          return false;
        }
      }
      return true;
    });
  }, [searchTerm, locationFilter, regionFilter, sectorFilter, statusFilter, showMergedOrDuplicate, tuitionBandFilter, supportOnlyFilter]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`DANH BẠ ${ACTIVE_PRIMARY_INSTITUTION_COUNT} TRƯỜNG & ${ACTIVE_CAMPUS_COUNT} CƠ SỞ ĐẠI HỌC (34 TỈNH/THÀNH NQ 202/2025)`}
          subtitle="Tra cứu theo mã trường, tên viết tắt (CTU, HUST, NEU, FTU, UEH...), phân hiệu/khu vực (FPT, CTU Khu I/II/Hòa An/Sóc Trăng, UEH...) hoặc 34 tỉnh thành."
        />
      </Reveal>

      {/* Filter Bar */}
      <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm mã trường (CTU, HUST, NEU, FTU, UEH, TCT, BKA), tên trường hoặc tỉnh..."
              className="w-full pl-9 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              aria-label="Lọc theo 34 tỉnh thành"
              className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              <option value="All">Cả nước (34 Tỉnh/Thành)</option>
              {SORTED_PROVINCES_34.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Lọc theo loại hình trường"
              className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              <option value="All">Mọi loại hình</option>
              <option value="PUBLIC">Công lập / ĐHQG</option>
              <option value="PRIVATE">Tư thục / Quốc tế</option>
              <option value="MILITARY_POLICE">Quân đội / Công an</option>
              <option value="BRANCH_CAMPUS">Phân hiệu</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={sectorFilter}
              onChange={(e) => setSectorFilter(e.target.value)}
              aria-label="Lọc theo lĩnh vực đào tạo"
              className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              <option value="All">Mọi lĩnh vực</option>
              {sectorOptions
                .filter((s) => s !== 'All')
                .map((s) => (
                  <option key={s} value={s}>
                    {formatSectorName(s)}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: 'Cả nước' },
                { id: 'BAC', label: 'Miền Bắc' },
                { id: 'TRUNG', label: 'Miền Trung' },
                { id: 'NAM', label: 'Miền Nam' },
                { id: 'DBSCL', label: 'ĐBSCL' },
              ] as const
            ).map((reg) => (
              <button
                key={reg.id}
                type="button"
                onClick={() => {
                  setRegionFilter(reg.id);
                  setVisibleCount(48);
                }}
                className={`px-2.5 py-1 rounded-[2px] text-[11px] font-bold border cursor-pointer ${
                  regionFilter === reg.id
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                }`}
              >
                {reg.label}
              </button>
            ))}
            <span className="text-[#CBD5E1] mx-1">|</span>
            {[
              { id: 'ALL', label: 'Mọi mức học phí' },
              { id: 'FREE', label: 'Miễn 100% (NĐ 116 / CA-QĐ)' },
              { id: 'UNDER_20', label: 'Dưới 20 tr/năm' },
              { id: 'FROM_20_TO_35', label: '20 – 35 tr/năm' },
              { id: 'OVER_35', label: 'Trên 35 tr / Tư thục' },
            ].map((band) => (
              <button
                key={band.id}
                type="button"
                onClick={() => setTuitionBandFilter(band.id as any)}
                className={`px-2.5 py-1 rounded-[2px] text-[11px] font-semibold border cursor-pointer ${
                  tuitionBandFilter === band.id
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                }`}
              >
                {band.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSupportOnlyFilter((p) => !p)}
              aria-pressed={supportOnlyFilter}
              className={`px-2.5 py-1 rounded-[2px] text-[11px] font-semibold border cursor-pointer ${
                supportOnlyFilter
                  ? 'bg-[#166534] text-white border-[#166534]'
                  : 'bg-[#F0FDF4] text-[#166534] border-[#86EFAC] hover:bg-[#DCFCE7]'
              }`}
            >
              Hỗ trợ vùng / Giảm phí / Học bổng
            </button>
          </div>
          <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569] cursor-pointer">
            <input
              type="checkbox"
              checked={showMergedOrDuplicate}
              onChange={(e) => setShowMergedOrDuplicate(e.target.checked)}
              className="w-3.5 h-3.5 accent-brand"
            />
            <span>Hiện mã cũ đã sáp nhập</span>
          </label>
        </div>
      </div>

      <div className="text-xs text-[#475569]">
        Hiển thị <strong className="text-brand-deep tabular-nums">{Math.min(visibleCount, filteredUniversities.length)}</strong> /{' '}
        <strong className="text-brand-deep tabular-nums">{filteredUniversities.length}</strong> cơ sở đào tạo đại học
      </div>

      {filteredUniversities.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Không tìm thấy trường đại học phù hợp"
          description="Thử xóa bộ lọc hoặc nhập tên tỉnh cũ/mới (VD: Cần Thơ, Bình Định, TP.HCM)."
          actionLabel="Đặt lại bộ lọc"
          onAction={() => {
            setSearchTerm('');
            setLocationFilter('All');
            setStatusFilter('All');
            setSectorFilter('All');
            setTuitionBandFilter('ALL');
            setSupportOnlyFilter(false);
            setVisibleCount(48);
          }}
        />
      ) : (
        <>
          <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
            {filteredUniversities.slice(0, visibleCount).map((entry) => {
            const uni = entry.institution;
            const provinceAliasNote = entry.provinceAliasNote;
            const isSaved = savedCodes.includes(uni.code);
            const cat = resolveInstitutionCategoryBadge(uni);
            const tuition = getSchoolTuitionEstimate(uni);
            const progStats = programCountsMap.get(uni.code);
            const tuitionText = entry.tuitionTextOverride || tuition.text;
            return (
              <article
                key={entry.entryKey}
                className="p-4 border-r border-b border-hairline flex flex-col justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-xs">
                        {entry.branchBadge || uni.code}
                      </span>
                      {entry.acronym &&
                        entry.acronym !== uni.code &&
                        !(entry.branchBadge || '').toUpperCase().includes(entry.acronym.toUpperCase()) && (
                          <span className="px-1.5 py-0.5 rounded-[2px] border border-brand-tint bg-surface-tint text-brand-deep font-mono font-bold text-[10px]">
                            {entry.acronym}
                          </span>
                        )}
                      {entry.isBranchProjection && (
                        <PortalBadge tone="warning">
                          {entry.isSameProvinceZone ? 'Khu / Cơ sở' : 'Cơ sở ngoài tỉnh'}
                        </PortalBadge>
                      )}
                      <PortalBadge tone={cat.categoryKey === 'MILITARY_POLICE' ? 'danger' : 'blue'}>
                        {cat.label}
                      </PortalBadge>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(uni.code)}
                      aria-label={isSaved ? `Bỏ lưu ${entry.displayName}` : `Lưu ${entry.displayName}`}
                      aria-pressed={isSaved}
                      className={`p-1.5 rounded-[2px] border cursor-pointer ${
                        isSaved
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-surface-tint'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  <h2 className="font-bold text-sm text-[#0F172A] leading-snug">
                    {entry.displayName}
                  </h2>

                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#475569]">
                    <MapPin className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
                    <span>{entry.province}</span>
                    {provinceAliasNote && (
                      <span className="px-1.5 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold">
                        {provinceAliasNote}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-[2px] border text-[11px] font-semibold ${tuition.color}`}>
                      {tuitionText}
                    </span>
                    {(entry.branchProgramCountLabel || progStats) && (
                      <span className="px-2 py-0.5 rounded-[2px] bg-[#F8FAFC] border border-hairline text-[#475569] text-[11px] font-medium">
                        {entry.branchProgramCountLabel || progStats?.cardBadgeLabel}
                      </span>
                    )}
                  </div>

                  {(entry.branchCutoffSummary || uni.cutoff_2026_summary) && (
                    <ExpandableText
                      text={entry.branchCutoffSummary || uni.cutoff_2026_summary || ''}
                      maxLines={2}
                      charThreshold={110}
                      className="text-[11px] text-[#334155] leading-relaxed"
                    />
                  )}
                </div>

                <div className="pt-2 border-t border-hairline flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onSelectSchool(entry.institutionCode, entry.campusId)}
                    className="inline-flex items-center gap-1.5 text-brand-deep hover:underline font-bold text-xs cursor-pointer"
                  >
                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{entry.isBranchProjection ? 'Xem hồ sơ cơ sở này' : 'Xem hồ sơ 8 mục & Chương trình đào tạo'}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
          </div>
          </div>
          {filteredUniversities.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 48)}
                className="px-5 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
              >
                Xem thêm trường đại học ({visibleCount}/{filteredUniversities.length})
              </button>
            </div>
          )}
      </>
      )}
    </div>
  );
};
