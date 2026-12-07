import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  MapPin,
  Search,
  Wallet,
} from 'lucide-react';
import { ND238_2025_TUITION_CEILINGS_2026_2027 } from '../../data/admissionsAuditedEngine';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { getCampusesForInstitution } from '../../data/campusNetworkCatalog';
import { getEnrichedPolicyByCode } from '../../data/institutionPolicies300';
import {
  estimateSchoolProgramTuitionMln,
  isPedagogyMajorOrRecord,
  resolveStandard7DigitMajorCode,
} from '../../services/careerCatalog';
import {
  SORTED_PROVINCES_34,
  removeVietnameseTones,
} from '../../services/unifiedSearchEngine';
import {
  filterCampusDirectoryEntries,
  getAllCampusDirectoryEntries,
  resolveTuitionRepresentativeAnnualMln,
  type CampusDirectoryEntry,
} from '../../utils/campusDirectoryEntries';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import {
  estimateAnnualLivingCostMln,
  estimateMajorDurationYears,
  resolveMajorSectorGroupLabel,
} from '../../utils/tuitionDurationHelper';
import { getVerifiedSchoolTuitionProfile } from '../../utils/tuitionProfileResolver';
import { getSearchAliasesForCode } from '../../data/universityAcronyms';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { ThreeCardShowcase } from '../../ui/ThreeCardShowcase';
import { Reveal } from '../../ui/motion/Reveal';

interface TuitionPageProps {
  onSelectSchool: (code: string, campusId?: string) => void;
}

const fmtNum = (val: number, decimals = 1): string => {
  const fixed = Number(val.toFixed(decimals));
  return fixed.toLocaleString('vi-VN', {
    minimumFractionDigits: decimals === 2 ? 2 : 0,
    maximumFractionDigits: decimals,
  });
};

export const TuitionPage: React.FC<TuitionPageProps> = ({ onSelectSchool }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [budgetMax, setBudgetMax] = useState<number>(500);
  const [regionFilter, setRegionFilter] = useState<'ALL' | 'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>('ALL');
  const [provinceFilter, setProvinceFilter] = useState<string>('ALL');
  const [ownershipFilter, setOwnershipFilter] = useState<'ALL' | 'FREE' | 'PUBLIC' | 'PRIVATE'>('ALL');
  const [showMergedCodes, setShowMergedCodes] = useState<boolean>(false);
  const [expandedEntryKey, setExpandedEntryKey] = useState<string | null>(null);
  const [includeLivingCost, setIncludeLivingCost] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(40);

  const allActiveEntriesCount = useMemo(
    () => filterCampusDirectoryEntries({ includeMergedOrDuplicate: false }).length,
    []
  );
  const allEntriesCount = useMemo(() => getAllCampusDirectoryEntries().length, []);

  // Pre-index majors by institution_code for search-by-major and fast click-to-expand
  const programsByInstCode = useMemo(() => {
    const map = new Map<string, typeof AUDITED_MAJOR_METHOD_SCORING_DB>();
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      const code = r.institution_code.toUpperCase();
      if (!map.has(code)) map.set(code, []);
      map.get(code)!.push(r);
    }
    return map;
  }, []);

  const majorSearchMatchedInstCodes = useMemo(() => {
    const q = removeVietnameseTones(searchTerm.trim());
    if (!q || q.length < 2) return null;
    const matched = new Set<string>();
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (removeVietnameseTones(r.audited_major_name).includes(q)) {
        matched.add(r.institution_code.toUpperCase());
      }
    }
    return matched;
  }, [searchTerm]);

  const filteredEntries = useMemo(() => {
    const q = removeVietnameseTones(searchTerm.trim());
    const searchingLegacyCode =
      showMergedCodes ||
      /\b(lbs|dnv|noi vu|luc quan 2)\b/.test(q);
    const base = filterCampusDirectoryEntries({
      searchQuery: '',
      location: provinceFilter === 'ALL' ? undefined : provinceFilter,
      region: regionFilter,
      includeMergedOrDuplicate: searchingLegacyCode,
    });

    return base.filter((entry) => {
      const u = entry.institution;
      if (q) {
        const aliasesText = getSearchAliasesForCode(entry.institutionCode).join(' ');
        const textMatch = removeVietnameseTones(
          `${entry.institutionCode} ${aliasesText} ${entry.branchBadge || ''} ${entry.displayName} ${u.official_name} ${entry.province} ${entry.address}`
        ).includes(q);
        const majorMatch = majorSearchMatchedInstCodes?.has(entry.institutionCode) || false;
        if (!textMatch && !majorMatch) return false;
      }

      const repMln = resolveTuitionRepresentativeAnnualMln(entry);
      if (budgetMax < 500 && repMln > budgetMax) return false;

      const prof = getVerifiedSchoolTuitionProfile(u);
      const isFree = prof.isSpecial || repMln === 0;
      const isPriv =
        u.institution_status === 'PRIVATE' ||
        u.ownership_type === 'Tư thục' ||
        u.ownership_type === 'Quốc tế' ||
        prof.isPrivateOrIntl;

      if (ownershipFilter === 'FREE' && !isFree) return false;
      if (ownershipFilter === 'PUBLIC' && (isFree || isPriv)) return false;
      if (ownershipFilter === 'PRIVATE' && !isPriv) return false;

      return true;
    });
  }, [searchTerm, majorSearchMatchedInstCodes, provinceFilter, regionFilter, budgetMax, ownershipFilter, showMergedCodes]);

  const buildExpandedGroupsForEntry = (entry: CampusDirectoryEntry) => {
    const inst = entry.institution;
    const code = entry.institutionCode;
    const redirectCode = String(inst.redirect_target_code || '').toUpperCase();
    const directRecs = programsByInstCode.get(code) || [];
    const rawRecs =
      directRecs.length > 0
        ? directRecs
        : redirectCode
          ? programsByInstCode.get(redirectCode) || []
          : [];

    // Deduplicate by normalized major name
    const uniqueByMajor = new Map<
      string,
      {
        majorName: string;
        majorCode7: string;
        clusterLabel: string;
        annualMln: number;
        durationYears: number;
        durationLabel: string;
        isFree: boolean;
      }
    >();

    const primaryCampus = getCampusesForInstitution(code).find((c) => c.isPrimary);
    const hasCampusTuition =
      typeof entry.tuitionMidpointMln === 'number' && entry.tuitionMidpointMln > 0;
    const campusRatio =
      hasCampusTuition && primaryCampus && primaryCampus.tuitionMidpointMln > 0
        ? entry.tuitionMidpointMln! / primaryCampus.tuitionMidpointMln
        : 1;

    for (const r of rawRecs) {
      const cleanName = r.audited_major_name.trim();
      const dedupeKey = removeVietnameseTones(cleanName);
      if (uniqueByMajor.has(dedupeKey)) continue;

      const sourceCode = directRecs.length > 0 ? code : redirectCode || code;
      const progIdSuffix = String(r.program_id || '').replace(new RegExp(`^${sourceCode}_+`), '');
      const majorCode7 = /^\d{7}$/.test(progIdSuffix)
        ? progIdSuffix
        : resolveStandard7DigitMajorCode(cleanName, inst.primary_sector);

      let annualMln = estimateSchoolProgramTuitionMln(inst, majorCode7, cleanName);
      if (annualMln > 0 && hasCampusTuition) {
        if (code === 'FPT') {
          annualMln = entry.tuitionMidpointMln!;
        } else if (entry.isBranchProjection && campusRatio > 0 && campusRatio !== 1) {
          annualMln = Number((annualMln * campusRatio).toFixed(1));
        }
      }

      const isCivilianTrack = /\bdan su\b/.test(removeVietnameseTones(cleanName));
      const isMilOrPol =
        !isCivilianTrack &&
        (inst.primary_sector === 'CONG_AN_QUAN_DOI' || inst.ownership_type === 'Công an / Quân đội');
      const isFree =
        annualMln === 0 ||
        isMilOrPol ||
        isPedagogyMajorOrRecord(majorCode7, cleanName);

      const dur = estimateMajorDurationYears(code, cleanName, majorCode7);
      const clusterLabel = resolveMajorSectorGroupLabel(cleanName, majorCode7, inst.primary_sector);

      uniqueByMajor.set(dedupeKey, {
        majorName: cleanName,
        majorCode7,
        clusterLabel,
        annualMln: isFree ? 0 : annualMln,
        durationYears: dur.years,
        durationLabel: dur.label,
        isFree,
      });
    }

    // Fallback when a branch code (like YHT) has 0 direct rows in 05
    if (uniqueByMajor.size === 0) {
      const prof = getVerifiedSchoolTuitionProfile(inst);
      const repMln = resolveTuitionRepresentativeAnnualMln(entry);
      const fallbackDur = estimateMajorDurationYears(code, inst.official_name);
      const clusterLabel = resolveMajorSectorGroupLabel(inst.official_name, '', inst.primary_sector);
      uniqueByMajor.set('default', {
        majorName: `Chương trình đào tạo chuẩn (${inst.official_name})`,
        majorCode7: '',
        clusterLabel,
        annualMln: prof.isSpecial ? 0 : repMln,
        durationYears: fallbackDur.years,
        durationLabel: fallbackDur.label,
        isFree: prof.isSpecial || repMln === 0,
      });
    }

    const grouped = new Map<
      string,
      Array<ReturnType<typeof uniqueByMajor.values> extends IterableIterator<infer T> ? T : never>
    >();
    for (const item of uniqueByMajor.values()) {
      if (!grouped.has(item.clusterLabel)) grouped.set(item.clusterLabel, []);
      grouped.get(item.clusterLabel)!.push(item);
    }

    return Array.from(grouped.entries()).map(([clusterName, items]) => ({
      clusterName,
      items: items.sort((a, b) => a.majorName.localeCompare(b.majorName, 'vi')),
    }));
  };

  const scrollToCeilings = () => {
    if (typeof document !== 'undefined') {
      document.getElementById('nx-nd238-ceilings')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`TRA CỨU HỌC PHÍ ${allEntriesCount} CƠ SỞ ĐẠI HỌC & KHUNG TRẦN NĐ 238/2025 (${ACTIVE_SEASON_YEAR})`}
          subtitle={`Hiển thị toàn bộ ${allActiveEntriesCount} cơ sở tuyển sinh đang hoạt động (trong tổng ${allEntriesCount} cơ sở gồm cả mã sáp nhập LBS/DNV) theo 34 tỉnh/thành mới. Bấm vào từng trường để mở học phí theo khối ngành và tổng học phí cả niên khóa học.`}
        />
      </Reveal>

      {/* Video 1 Pattern: 3-Card Financial Pillars Showcase */}
      <ThreeCardShowcase
        title="3 trụ cột tài chính & miễn giảm học phí đại học"
        subtitle="Đối chiếu nhanh chính sách hỗ trợ Nhà nước, ưu đãi học bổng theo phân hiệu và khung trần học phí chính quy 2026–2027."
        centeredHeader={false}
        cards={[
          {
            id: 'pillar-nd116',
            eyebrow: 'Trụ cột 01 · Chính sách Nhà nước',
            title: 'Miễn học phí NĐ 116 & Bao cấp',
            description:
              'Sinh viên ngành Sư phạm được miễn 100% học phí và hỗ trợ 3,63 triệu/tháng (NĐ 116/2020 & NĐ 60/2025). Khối Công an & Quân đội bao cấp toàn bộ học phí và sinh hoạt phí.',
            metricLabel: '0 đ/năm',
            ctaLabel: 'Lọc trường miễn học phí',
            onClick: () => {
              setOwnershipFilter('FREE');
              setBudgetMax(500);
              setVisibleCount(40);
            },
          },
          {
            id: 'pillar-campus',
            eyebrow: 'Trụ cột 02 · Ưu đãi theo phân hiệu',
            title: 'Học bổng & Ưu đãi theo cơ sở',
            description:
              'Nhiều mạng lưới phân tách rõ biểu phí giữa trụ sở chính và phân hiệu vùng (VD: Đại học FPT Cần Thơ & Đà Nẵng giảm 30% còn ~46,4–75,2 tr/năm so với ~94,8 tr tại Hà Nội/TP.HCM).',
            metricLabel: 'Giảm 30%–50%',
            ctaLabel: 'Xem Đại học FPT Cần Thơ',
            onClick: () => {
              setSearchTerm('FPT');
              setProvinceFilter('TP. Cần Thơ');
              setBudgetMax(500);
            },
          },
          {
            id: 'pillar-nd238',
            eyebrow: 'Trụ cột 03 · Pháp lý 2026–2027',
            title: 'Khung trần NĐ 238/2025',
            description:
              'Quy định mức trần học phí công lập chưa tự chủ (17,1–35,0 tr/năm cho 10 tháng học) và giới hạn tự chủ mức 1 (×2), tự chủ mức 2 (×2,5) theo 8 khối ngành đào tạo.',
            metricLabel: '8 khối ngành',
            ctaLabel: 'Xem bảng trần NĐ 238',
            onClick: scrollToCeilings,
          },
        ]}
      />

      {/* Comprehensive Filter Panel */}
      <div className="rounded-[2px] border border-brand-tint bg-surface-tint p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setVisibleCount(40);
              }}
              placeholder="Tìm mã trường, tên trường hoặc ngành..."
              className="w-full pl-9 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs sm:text-sm"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={provinceFilter}
              onChange={(e) => {
                setProvinceFilter(e.target.value);
                setVisibleCount(40);
              }}
              aria-label="Lọc theo 34 tỉnh thành mới"
              className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              <option value="ALL">Cả nước (34 Tỉnh/Thành mới)</option>
              {SORTED_PROVINCES_34.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={ownershipFilter}
              onChange={(e) => {
                setOwnershipFilter(e.target.value as any);
                setVisibleCount(40);
              }}
              aria-label="Lọc theo loại hình học phí"
              className="w-full px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              <option value="ALL">Mọi loại hình trường</option>
              <option value="FREE">Miễn HP (Sư phạm / CA-QĐ)</option>
              <option value="PUBLIC">Công lập đóng học phí</option>
              <option value="PRIVATE">Tư thục / Quốc tế</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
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
                  setVisibleCount(40);
                }}
                className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-bold cursor-pointer ${
                  regionFilter === reg.id
                    ? 'bg-brand text-white border-brand'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-white/80'
                }`}
              >
                {reg.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={showMergedCodes}
                onChange={(e) => {
                  setShowMergedCodes(e.target.checked);
                  setVisibleCount(40);
                }}
                className="w-3.5 h-3.5 accent-brand"
              />
              <span>Hiện mã cũ đã sáp nhập (LBS, DNV)</span>
            </label>
            <span className="font-bold text-brand-deep">Ngân sách tối đa/năm:</span>
            <span className="px-2.5 py-1 rounded-[2px] bg-brand-deep text-white font-mono font-extrabold text-xs tabular-nums">
              {budgetMax >= 500 ? 'Không giới hạn' : `≤ ${budgetMax} tr/năm`}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <input
            type="range"
            min={0}
            max={500}
            step={10}
            value={budgetMax}
            aria-label="Ngân sách học phí tối đa"
            onChange={(e) => {
              setBudgetMax(parseInt(e.target.value, 10));
              setVisibleCount(40);
            }}
            className="w-full accent-brand"
          />
          <div className="flex justify-between text-[11px] text-[#475569] font-semibold">
            <span>0 tr (Miễn phí)</span>
            <span>40 tr (Công lập chuẩn)</span>
            <span>100 tr (CLC / Tư thục)</span>
            <span>350+ tr (Quốc tế)</span>
            <span>500 tr (Tất cả)</span>
          </div>
        </div>
      </div>

      {/* Main Directory Table with Click-to-Expand */}
      {filteredEntries.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Không tìm thấy trường hoặc mức học phí phù hợp"
          description="Thử mở rộng mức ngân sách tối đa hoặc đặt lại bộ lọc vùng/tỉnh."
          actionLabel="Hiển thị toàn bộ trường"
          onAction={() => {
            setSearchTerm('');
            setBudgetMax(500);
            setRegionFilter('ALL');
            setProvinceFilter('ALL');
            setOwnershipFilter('ALL');
          }}
        />
      ) : (
        <>
          <PortalTable
            title={`DANH BẠ HỌC PHÍ ĐẠI HỌC & PHÂN HIỆU (${filteredEntries.length} CƠ SỞ · BẤM VÀO TRƯỜNG ĐỂ MỞ HỌC PHÍ KHỐI NGÀNH & CẢ NIÊN KHÓA)`}
          >
            <thead>
              <tr>
                <th className="w-8" aria-label="Mở rộng" />
                <th>Mã</th>
                <th>Trường &amp; Cơ sở</th>
                <th>Tỉnh/Thành</th>
                <th className="text-right">Học phí / năm</th>
                <th className="text-right">Sinh hoạt phí / năm</th>
              </tr>
            </thead>
            <tbody>
              {filteredEntries.slice(0, visibleCount).map((entry) => {
                const u = entry.institution;
                const prof = getVerifiedSchoolTuitionProfile(u);
                const isExpanded = expandedEntryKey === entry.entryKey;
                const isMilOrPol =
                  u.primary_sector === 'CONG_AN_QUAN_DOI' ||
                  u.ownership_type === 'Công an / Quân đội';
                const livingAnnual = estimateAnnualLivingCostMln(entry.province, isMilOrPol);
                const annualDisplay = entry.tuitionTextOverride || prof.shortRange;
                const groups = isExpanded ? buildExpandedGroupsForEntry(entry) : [];
                const totalMajors = groups.reduce((acc, g) => acc + g.items.length, 0);
                const effectiveUrl = entry.tuitionUrl || entry.officialUrl;
                const linkMeta = classifyAdmissionsLink(effectiveUrl, u.url_type);

                return (
                  <React.Fragment key={entry.entryKey}>
                    <tr
                      onClick={() =>
                        setExpandedEntryKey((prev) => (prev === entry.entryKey ? null : entry.entryKey))
                      }
                      className={`cursor-pointer transition-colors ${
                        isExpanded ? 'bg-surface-tint' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <td className="text-center">
                        <button
                          type="button"
                          aria-expanded={isExpanded}
                          aria-label={isExpanded ? `Thu gọn ${entry.displayName}` : `Xem học phí theo khối ngành của ${entry.displayName}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setExpandedEntryKey((prev) =>
                              prev === entry.entryKey ? null : entry.entryKey
                            );
                          }}
                          className="p-1 text-brand-deep cursor-pointer"
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronRight className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectSchool(entry.institutionCode, entry.campusId);
                          }}
                          className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer"
                        >
                          {entry.branchBadge || entry.institutionCode}
                        </button>
                      </td>
                      <td>
                        <div className="font-bold text-[#0F172A]">{entry.displayName}</div>
                        <div className="text-[11px] text-[#475569]">
                          {u.ownership_type || 'Công lập'} · Bấm để xem chi tiết từng khối ngành &amp; cả khóa
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-[#334155]">
                          <MapPin className="w-3 h-3 text-brand shrink-0" aria-hidden="true" />
                          <span>{entry.province}</span>
                        </span>
                      </td>
                      <td className="text-right font-mono font-extrabold text-brand-deep tabular-nums">
                        {annualDisplay}
                      </td>
                      <td className="text-right font-mono tabular-nums whitespace-nowrap text-[#334155]">
                        {livingAnnual === 0 ? 'Bao cấp 100%' : `~${livingAnnual} tr/năm`}
                      </td>
                    </tr>

                    {isExpanded && (
                      <tr>
                        <td colSpan={6} className="p-0 bg-[#F8FAFC]">
                          <div className="p-4 sm:p-5 border-y-2 border-brand space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-3">
                              <div className="space-y-1">
                                <div className="font-extrabold text-sm text-brand-deep flex items-center gap-2">
                                  <Wallet className="w-4 h-4" aria-hidden="true" />
                                  <span>
                                    HỌC PHÍ CHI TIẾT THEO KHỐI NGÀNH &amp; CẢ NIÊN KHÓA — {entry.displayName.toUpperCase()}
                                  </span>
                                </div>
                                <div className="text-[11px] text-[#475569]">
                                  Địa chỉ: {entry.address}
                                  {u.redirect_target_code && (
                                    <> · Kế thừa / đối soát từ mã <strong className="font-mono text-brand-deep">{u.redirect_target_code}</strong></>
                                  )}{' '}
                                  · Đối soát {totalMajors} ngành/chương trình · Sinh hoạt phí ước tính:{' '}
                                  <strong>{livingAnnual === 0 ? 'Bao cấp' : `~${livingAnnual} tr/năm`}</strong>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#B8C4D0] bg-white font-bold text-[11px] text-[#0F172A] cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={includeLivingCost}
                                    onChange={(e) => setIncludeLivingCost(e.target.checked)}
                                    className="w-3.5 h-3.5 accent-brand"
                                  />
                                  <span>Cộng thêm sinh hoạt phí cả khóa</span>
                                </label>
                                <a
                                  href={effectiveUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] border border-brand bg-white hover:bg-surface-tint text-brand-deep font-bold text-[11px]"
                                >
                                  <span>{linkMeta.label}</span>
                                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                </a>
                                <button
                                  type="button"
                                  onClick={() => onSelectSchool(entry.institutionCode, entry.campusId)}
                                  className="px-3 py-1.5 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer"
                                >
                                  Mở hồ sơ trường →
                                </button>
                              </div>
                            </div>

                            <div className="space-y-3">
                              {groups.map((grp) => (
                                <div key={grp.clusterName} className="rounded-[2px] border border-[#CBD5E1] bg-white overflow-hidden">
                                  <div className="px-3.5 py-2 bg-surface-subhead border-b border-[#CBD5E1] font-extrabold text-brand-deep flex items-center justify-between">
                                    <span>Khối ngành: {grp.clusterName}</span>
                                    <span className="font-mono text-[11px]">{grp.items.length} ngành</span>
                                  </div>
                                  <div className="overflow-x-auto">
                                    <table className="w-full text-xs border-collapse">
                                      <thead>
                                        <tr className="bg-[#F8FAFC] border-b border-hairline text-[#475569]">
                                          <th className="text-left px-3 py-2 font-bold">Ngành / Chương trình</th>
                                          <th className="text-left px-3 py-2 font-bold">Thời gian</th>
                                          <th className="text-right px-3 py-2 font-bold">Học phí / năm</th>
                                          <th className="text-right px-3 py-2 font-bold">Cả niên khóa học</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-hairline">
                                        {grp.items.map((prog) => {
                                          const courseTuition = prog.isFree
                                            ? 0
                                            : Number((prog.annualMln * prog.durationYears).toFixed(1));
                                          const courseLiving = Number(
                                            (livingAnnual * prog.durationYears).toFixed(1)
                                          );
                                          const totalWithLiving = Number(
                                            (courseTuition + courseLiving).toFixed(1)
                                          );

                                          return (
                                            <tr key={prog.majorName} className="hover:bg-[#F8FAFC]">
                                              <td className="px-3 py-2 font-semibold text-[#0F172A]">
                                                {prog.majorName}
                                                {prog.majorCode7 && (
                                                  <span className="ml-1.5 font-mono text-[10.5px] text-[#64748B]">
                                                    ({prog.majorCode7})
                                                  </span>
                                                )}
                                              </td>
                                              <td className="px-3 py-2 whitespace-nowrap text-[#475569]">
                                                {prog.durationLabel}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono font-bold text-brand-deep tabular-nums whitespace-nowrap">
                                                {prog.isFree ? '0 đ (Miễn 100%)' : `${fmtNum(prog.annualMln)} tr/năm`}
                                              </td>
                                              <td className="px-3 py-2 text-right font-mono font-extrabold text-[#0F172A] tabular-nums whitespace-nowrap">
                                                {includeLivingCost ? (
                                                  <span>
                                                    {fmtNum(totalWithLiving)} tr{' '}
                                                    <span className="font-normal text-[10.5px] text-[#475569]">
                                                      (HP {prog.isFree ? '0' : fmtNum(courseTuition)} + SHP {fmtNum(courseLiving)})
                                                    </span>
                                                  </span>
                                                ) : prog.isFree ? (
                                                  <span className="text-[#166534]">0 đ (Miễn 100% cả khóa)</span>
                                                ) : (
                                                  <span>
                                                    ~{fmtNum(courseTuition)} tr / {prog.durationYears} năm
                                                  </span>
                                                )}
                                              </td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              ))}
                            </div>
                            {(() => {
                              const pol = getEnrichedPolicyByCode(entry.institutionCode);
                              const schols = pol?.scholarships || [];
                              if (schols.length === 0) return null;
                              return (
                                <div className="rounded-[2px] border border-[#CBD5E1] bg-white overflow-hidden">
                                  <div className="px-3.5 py-2 bg-[#F8FAFC] border-b border-[#CBD5E1] flex items-center justify-between gap-2">
                                    <span className="font-extrabold text-brand-deep">
                                      Học bổng, Cách nộp &amp; Trang đăng ký ({schols.length} gói)
                                    </span>
                                    <a
                                      href={schols[0].scholarship_url || pol?.source_url || effectiveUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand hover:underline"
                                    >
                                      <span>Mở trang học bổng</span>
                                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                                    </a>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-hairline">
                                    {schols.slice(0, 2).map((s, sIdx) => (
                                      <div key={`${s.name}-${sIdx}`} className="p-3 space-y-1 text-[11px]">
                                        <div className="font-bold text-[#0F172A]">{s.name}</div>
                                        <div className="font-mono font-bold text-[#166534]">{s.value_summary}</div>
                                        {s.how_to_apply && (
                                          <div className="text-[#334155]">
                                            <strong>Cách nộp:</strong> {s.how_to_apply}
                                          </div>
                                        )}
                                        {s.submission_method && (
                                          <div className="text-[#475569] font-semibold">
                                            Phương thức: {s.submission_method}
                                          </div>
                                        )}
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </PortalTable>

          {filteredEntries.length > visibleCount && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 40)}
                className="px-5 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
              >
                Xem thêm trường &amp; cơ sở ({visibleCount}/{filteredEntries.length})
              </button>
            </div>
          )}
        </>
      )}

      {/* Fixed NĐ 238/2025 8-Block Tuition Ceilings Table */}
      <div id="nx-nd238-ceilings">
        <PortalTable title="KHUNG TRẦN HỌC PHÍ 8 KHỐI NGÀNH ĐÀO TẠO THEO NGHỊ ĐỊNH 238/2025/NĐ-CP (10 THÁNG/NĂM)">
          <thead>
            <tr>
              <th>Khối ngành đào tạo</th>
              <th className="text-right">Trần chưa tự chủ (2026–2027)</th>
              <th className="text-right">Trần tự chủ mức 1 (×2)</th>
              <th className="text-right">Trần tự chủ mức 2 (×2,5)</th>
            </tr>
          </thead>
          <tbody>
            {ND238_2025_TUITION_CEILINGS_2026_2027.map((c, idx) => {
              const nonAutoYear = c.ceilingMlnMonth * 10;
              const tier1Year = c.ceilingMlnMonth * 20;
              const tier2Year = c.ceilingMlnMonth * 25;
              return (
                <tr key={c.block || idx}>
                  <td className="font-semibold text-[#0F172A]">
                    <span className="font-mono font-bold text-brand-deep mr-1.5">{c.block}</span>
                    <span>— {c.sectorName}</span>
                  </td>
                  <td className="text-right font-mono font-bold text-brand-deep tabular-nums whitespace-nowrap">
                    {fmtNum(nonAutoYear, 2)} tr/năm{' '}
                    <span className="text-[10.5px] font-normal text-[#475569]">
                      ({fmtNum(c.ceilingMlnMonth, 2)} tr/tháng)
                    </span>
                  </td>
                  <td className="text-right font-mono tabular-nums whitespace-nowrap">
                    {fmtNum(tier1Year, 2)} tr/năm
                  </td>
                  <td className="text-right font-mono tabular-nums whitespace-nowrap">
                    {fmtNum(tier2Year, 2)} tr/năm
                  </td>
                </tr>
              );
            })}
          </tbody>
        </PortalTable>
      </div>
    </div>
  );
};
