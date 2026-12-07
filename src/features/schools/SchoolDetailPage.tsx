import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  FileText,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { getAuditedInstitution } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import {
  findCampusProfileById,
  getCampusesForInstitution,
} from '../../data/campusNetworkCatalog';
import { getEnrichedPolicyByCode } from '../../data/institutionPolicies300';
import {
  POLICE_INSTITUTION_CODES,
  buildSchoolApplicationGuide,
  getPoliceScreeningGuidesFor,
} from '../../data/admissionsApplicationGuides';
import {
  buildPerMajorSemesterTuitionRows,
  buildSchoolCampusLifeProfile,
} from '../../data/schoolCampusLifeProfiles';
import {
  CAND_INSTITUTION_CODES,
  normalizeCandInstitutionCode,
} from '../../services/admissionsCalculationEngine';
import { summarizeSchoolPrograms } from '../../utils/schoolProgramStats';
import {
  formatAdmissionMethod,
  formatComboBadgeLabel,
  formatInstitutionStatus,
  formatSectorName,
} from '../../utils/admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from '../../utils/tuitionProfileResolver';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import {
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
} from '../../utils/campusDirectoryEntries';
import {
  resolveSchoolThreeYearSummary,
  resolveThreeYearCutoffs,
} from '../../data/historicalCutoffs3Years';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { AIMajorSchoolAssistant } from '../shared/AIMajorSchoolAssistant';
import { MajorQuickDetailModal } from '../shared/MajorQuickDetailModal';
import { Reveal } from '../../ui/motion/Reveal';
import { CurriculumPortalModule } from '../shared/CurriculumPortalModule';
import { SchoolDetailHero } from './SchoolDetailHero';
import {
  PerMajorSemesterTuitionTable,
  SchoolCampusLifeAndTuitionTab,
} from './SchoolCampusLifeAndTuitionTab';

interface SchoolDetailPageProps {
  schoolCode: string;
  initialMajorSearch?: string;
  focusedCampusId?: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onBack: () => void;
  onSelectCampus?: (campusId?: string) => void;
  onCalculateScore: (recordId: string) => void;
  onCompareSchool: () => void;
  onOpenAIChat: (prompt?: string) => void;
}

type SchoolTabId =
  | 'overview'
  | 'majors'
  | 'curriculum'
  | 'scoring'
  | 'cutoffs'
  | 'tuition'
  | 'campuses'
  | 'campus_life';

export const SchoolDetailPage: React.FC<SchoolDetailPageProps> = ({
  schoolCode,
  initialMajorSearch = '',
  focusedCampusId,
  isSaved,
  onToggleSave,
  onBack,
  onSelectCampus,
  onCalculateScore,
  onCompareSchool,
  onOpenAIChat,
}) => {
  const [profileTab, setProfileTab] = useState<SchoolTabId>(
    initialMajorSearch ? 'majors' : 'overview'
  );
  const [majorSearchQuery, setMajorSearchQuery] = useState(initialMajorSearch);
  const [selectedComboFilter, setSelectedComboFilter] = useState('ALL');
  const [cutoffsVisibleCount, setCutoffsVisibleCount] = useState(24);
  const [showAllScholarships, setShowAllScholarships] = useState(false);
  const [modalRecord, setModalRecord] = useState<any | null>(null);

  useEffect(() => {
    setSelectedComboFilter('ALL');
    setCutoffsVisibleCount(24);
    setShowAllScholarships(false);
    setModalRecord(null);
    if (initialMajorSearch) {
      setMajorSearchQuery(initialMajorSearch);
      setProfileTab('majors');
    } else {
      setMajorSearchQuery('');
      setProfileTab('overview');
    }
  }, [schoolCode, initialMajorSearch]);

  const school = useMemo(() => getAuditedInstitution(schoolCode), [schoolCode]);
  const resolvedSchoolCode = school?.code || schoolCode.toUpperCase();

  const campusFocus = findCampusProfileById(focusedCampusId);
  const matchingCampusFocus =
    campusFocus && campusFocus.institutionCode === resolvedSchoolCode ? campusFocus : null;
  const campusesList = useMemo(
    () => getCampusesForInstitution(resolvedSchoolCode),
    [resolvedSchoolCode]
  );

  const schoolRecords = useMemo(
    () =>
      AUDITED_MAJOR_METHOD_SCORING_DB.filter(
        (r) => r.institution_code === resolvedSchoolCode
      ),
    [resolvedSchoolCode]
  );

  const branchMatchedRecords = useMemo(() => {
    if (!matchingCampusFocus || matchingCampusFocus.isPrimary) return [];
    const norm = (v?: string) =>
      String(v || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .trim();
    const labelCore = norm(
      matchingCampusFocus.shortBranchLabel
        .replace(/^(cơ sở|phân hiệu|khu vực|khu)\s+/i, '')
        .replace(/\(.*?\)/g, '')
    );
    const provCore = norm(matchingCampusFocus.province.replace(/^(tp\.?|tỉnh)\s+/i, ''));
    const tokens = [
      labelCore,
      labelCore.includes('hcm') ? 'ho chi minh' : '',
      !matchingCampusFocus.isPrimary && provCore && provCore !== 'can tho' && provCore !== 'ha noi'
        ? provCore
        : '',
    ].filter((t) => t.length >= 3);
    if (tokens.length === 0) return [];
    return schoolRecords.filter((r) => {
      const locNorm = norm(r.campus_location);
      const nameNorm = norm(r.audited_major_name);
      return tokens.some((t) => locNorm.includes(t) || nameNorm.includes(t));
    });
  }, [matchingCampusFocus, schoolRecords]);

  const activeScopeRecords =
    matchingCampusFocus && !matchingCampusFocus.isPrimary && branchMatchedRecords.length > 0
      ? branchMatchedRecords
      : schoolRecords;

  const isShowingSeparateBranchRecords =
    Boolean(matchingCampusFocus && !matchingCampusFocus.isPrimary && branchMatchedRecords.length > 0);
  const isShowingSharedFallbackForBranch =
    Boolean(matchingCampusFocus && !matchingCampusFocus.isPrimary && branchMatchedRecords.length === 0);

  const schoolProgramSummary = useMemo(
    () => summarizeSchoolPrograms(activeScopeRecords),
    [activeScopeRecords]
  );

  const enrichedPolicy = useMemo(
    () => getEnrichedPolicyByCode(resolvedSchoolCode),
    [resolvedSchoolCode]
  );

  const uniqueCombos = useMemo(
    () =>
      Array.from(new Set(activeScopeRecords.flatMap((r) => r.subject_combinations || []))).sort(),
    [activeScopeRecords]
  );

  const heroThptCombos = useMemo(() => {
    if (Array.isArray(school?.official_thpt_combinations) && school.official_thpt_combinations.length > 0) {
      return school.official_thpt_combinations;
    }
    const EXCLUDED_METHODS = new Set([
      'PT402_DGTD_TSA',
      'PT500_HO_SO_NANG_LUC',
      'PT2_CCNN_BCA',
      'PT303_RIENG',
    ]);
    return Array.from(
      new Set(
        activeScopeRecords
          .filter((r) => !EXCLUDED_METHODS.has(r.method_id))
          .flatMap((r) => r.subject_combinations || [])
      )
    ).sort();
  }, [school, activeScopeRecords]);

  const filteredSchoolRecords = useMemo(() => {
    const q = majorSearchQuery.toLowerCase().trim();
    return activeScopeRecords.filter((r) => {
      const matchQuery =
        !q ||
        r.audited_major_name.toLowerCase().includes(q) ||
        r.method_id.toLowerCase().includes(q) ||
        r.formula_id.toLowerCase().includes(q) ||
        (r.subject_combinations || []).some((c) => c.toLowerCase().includes(q));
      const matchCombo =
        selectedComboFilter === 'ALL' ||
        (r.subject_combinations || []).includes(selectedComboFilter);
      return matchQuery && matchCombo;
    });
  }, [activeScopeRecords, majorSearchQuery, selectedComboFilter]);

  if (!school) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyStateBanner
          variant="error"
          title={`Không tìm thấy hồ sơ trường mã "${schoolCode}"`}
          description={`Mã trường này chưa có trong danh bạ ${ACTIVE_PRIMARY_INSTITUTION_COUNT} trường & ${ACTIVE_CAMPUS_COUNT} cơ sở đào tạo chính quy.`}
          actionLabel={`Quay lại danh sách ${ACTIVE_PRIMARY_INSTITUTION_COUNT} trường`}
          onAction={onBack}
        />
      </div>
    );
  }
  const tuitionProfile = getVerifiedSchoolTuitionProfile(school);
  const campusLifeMeta = buildSchoolCampusLifeProfile(school, enrichedPolicy);
  const firstScholarship = enrichedPolicy?.scholarships?.[0]?.name || '';
  const dormHighlightTitle = campusLifeMeta?.campusLifeHighlights?.find((h) =>
    /ký túc|ktx|nội trú/i.test(`${h.title} ${h.detail}`)
  )?.title;
  const isRedirectedOrEmpty =
    schoolRecords.length === 0 ||
    school.institution_status === 'MERGED_HISTORICAL' ||
    school.institution_status === 'DUPLICATE_BRANCH_ROW';
  const heroProgramsTitle = matchingCampusFocus?.branchProgramCountLabel
    ? matchingCampusFocus.branchProgramCountLabel
    : school.official_total_programs
      ? `${school.official_total_programs} ${school.official_program_unit || 'ngành'}`
      : schoolProgramSummary.baseMajorCount > 0
        ? `${schoolProgramSummary.baseMajorCount} ngành tiêu biểu`
        : isRedirectedOrEmpty
          ? 'Chưa niêm yết'
          : `Đề án ${ACTIVE_SEASON_YEAR}`;
  const heroProgramsSubtext = matchingCampusFocus?.branchProgramCountLabel
    ? matchingCampusFocus.shortBranchLabel
    : school.official_total_programs
      ? `PA ${school.official_scheme_year || 2026} · ${schoolProgramSummary.baseMajorCount} ngành tra cứu trực tiếp`
      : schoolProgramSummary.baseMajorCount > 0
        ? schoolProgramSummary.hasProgramVariants
          ? `${schoolProgramSummary.programCount} chương trình cập nhật`
          : `Dữ liệu chính thức ${ACTIVE_SEASON_YEAR}`
        : isRedirectedOrEmpty
          ? 'Xem trường tiếp nhận'
          : `Theo đề án ${ACTIVE_SEASON_YEAR}`;

  const tabs: Array<{ id: SchoolTabId; label: string }> = [
    { id: 'overview', label: '1. Tổng quan' },
    { id: 'majors', label: schoolProgramSummary.tabProgramsLabel },
    { id: 'curriculum', label: '3. Khung chương trình' },
    { id: 'scoring', label: '4. Cách tính điểm' },
    { id: 'cutoffs', label: '5. Điểm chuẩn' },
    { id: 'tuition', label: '6. Học phí & Học bổng' },
    { id: 'campuses', label: '7. Cơ sở' },
    { id: 'campus_life', label: '8. Đời sống & Video' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 space-y-5 text-xs text-[#0F172A]">
      <div className="flex items-center justify-between pb-3 border-b border-[#D8DDE2]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 font-bold text-brand-deep hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Quay lại danh sách {ACTIVE_PRIMARY_INSTITUTION_COUNT} trường</span>
        </button>
        <span className="font-mono text-[11px] text-[#475569]">
          Hồ sơ trường chính quy · Mã {resolvedSchoolCode}
        </span>
      </div>

      {/* 2-Col Hero with 3000ms 10-photo Carousel */}
      <Reveal distance={10} duration={0.26}>
        <SchoolDetailHero
          school={school}
          campusFocus={matchingCampusFocus}
          majorCount={schoolProgramSummary.baseMajorCount || schoolRecords.length}
          programsTitle={heroProgramsTitle}
          uniqueCombinations={heroThptCombos}
          cutoffSummary={school.cutoff_2026_summary || school.cutoff_2025_summary}
          tuitionSummary={
            matchingCampusFocus ? matchingCampusFocus.tuitionText : tuitionProfile.shortRange
          }
          quotaSummary={heroProgramsSubtext}
          scholarshipSummary={firstScholarship}
          dormSummary={dormHighlightTitle}
          isSaved={isSaved}
          onToggleSave={onToggleSave}
          onOpenCalculator={() =>
            onCalculateScore(schoolRecords[0]?.record_id || '')
          }
          onCompareSchool={onCompareSchool}
          isLight
          sectorLabel={formatSectorName(school.primary_sector)}
          statusLabel={`${formatInstitutionStatus(school.institution_status, school.ownership_type)} · Mã cơ sở ${resolvedSchoolCode}`}
        />
      </Reveal>

      {/* Alerts & Flat 8-Tab Underline Bar */}
      <div className="space-y-3">
        {(school.institution_status === 'MERGED_HISTORICAL' ||
          school.institution_status === 'DUPLICATE_BRANCH_ROW' ||
          school.institution_status === 'BRANCH_CAMPUS') && (
          <div className="p-3 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Lưu ý trạng thái cơ sở ({formatInstitutionStatus(school.institution_status)}):</strong>{' '}
              Dữ liệu ngành và chỉ tiêu tuyển sinh của đơn vị này được công bố tập trung tại trường chủ quản.
            </div>
          </div>
        )}

        {matchingCampusFocus && (
          <div className="p-3 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="font-bold flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Đang xem cơ sở: {matchingCampusFocus.displayName} [{matchingCampusFocus.branchBadge}]</span>
              </div>
              <div className="text-[#334155]">
                Địa chỉ: {matchingCampusFocus.address} · Học phí: <strong>{matchingCampusFocus.tuitionText}</strong>
                {matchingCampusFocus.officialUrl && (
                  <>
                    {' · '}
                    <a
                      href={matchingCampusFocus.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-deep font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <span>{classifyAdmissionsLink(matchingCampusFocus.officialUrl).label} cơ sở</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setProfileTab('campuses')}
              className="px-3 py-1.5 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer"
            >
              Xem tất cả phân hiệu →
            </button>
          </div>
        )}

        {campusesList.length > 1 && (
          <div className="p-2.5 rounded-[2px] bg-[#F8FAFC] border border-hairline flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#475569] mr-1">
              Chọn cơ sở ({campusesList.length}):
            </span>
            <button
              type="button"
              onClick={() => onSelectCampus?.(undefined)}
              className={`px-2.5 py-1 rounded-[2px] text-[11px] font-semibold border cursor-pointer ${
                !matchingCampusFocus
                  ? 'bg-brand-deep text-white border-brand-deep'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-surface-tint'
              }`}
            >
              Toàn hệ thống ({resolvedSchoolCode})
            </button>
            {campusesList.map((c) => {
              const active = matchingCampusFocus?.campusId === c.campusId;
              return (
                <button
                  key={c.campusId}
                  type="button"
                  onClick={() => onSelectCampus?.(c.campusId)}
                  className={`px-2.5 py-1 rounded-[2px] text-[11px] font-semibold border cursor-pointer ${
                    active
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                  }`}
                >
                  {c.shortBranchLabel} · {c.province}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center border-b-2 border-hairline">
          {tabs.map((tab) => {
            const active = profileTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setProfileTab(tab.id)}
                className={`px-3 py-2.5 text-xs font-bold whitespace-nowrap border-b-[3px] -mb-[2px] cursor-pointer transition-colors ${
                  active
                    ? 'border-brand text-brand-deep bg-surface-tint'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: OVERVIEW */}
      {profileTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-2.5">
            <h2 className="text-sm font-extrabold uppercase text-brand-deep border-b border-hairline pb-2">
              Thông Tin Tuyển Sinh &amp; Quy Chế
            </h2>
            <div>• <strong>Cơ chế quản lý:</strong> {formatInstitutionStatus(school.institution_status)}</div>
            <div>• <strong>Lĩnh vực thế mạnh:</strong> {formatSectorName(school.primary_sector)}</div>
            <div>• <strong>Quy mô dữ liệu:</strong> {schoolProgramSummary.overviewScaleText}</div>
            {CAND_INSTITUTION_CODES.has(normalizeCandInstitutionCode(school.code)) && (
              <div className="p-3 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] space-y-1">
                <div className="font-bold">Điều kiện bắt buộc khối Công an nhân dân (CAND):</div>
                <div>• Đạt Sơ tuyển CAND tại Công an địa phương trước kỳ thi &amp; đặt Nguyện vọng 1 vào trường CAND.</div>
                <div>• Phân vùng tuyển sinh Phía Bắc / Phía Nam; điểm chuẩn tách riêng Nam / Nữ.</div>
              </div>
            )}
            {(() => {
              const effectiveUrl = matchingCampusFocus?.officialUrl || school.official_scheme_or_cutoff_url;
              if (!effectiveUrl) return null;
              const linkMeta = classifyAdmissionsLink(effectiveUrl, school.url_type);
              return (
                <div>
                  • <strong>{linkMeta.label}:</strong>{' '}
                  <a
                    href={effectiveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>{effectiveUrl}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>
              );
            })()}
          </div>

          <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-2.5">
            <h2 className="text-sm font-extrabold uppercase text-brand-deep border-b border-hairline pb-2">
              Chính Sách Điểm Ưu Tiên (TT 06/2026)
            </h2>
            <p className="text-[#334155] leading-relaxed">
              Áp dụng Thông tư 06/2026/TT-BGDĐT: tổng điểm cộng ưu tiên khu vực và đối tượng tối đa 3,0 điểm, giảm dần tuyến tính từ mức 22,5/30 điểm trở lên; điểm thưởng khuyến khích tối đa 3,0đ.
            </p>
            {Array.isArray(school.latest_admission_methods) && school.latest_admission_methods.length > 0 && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {school.latest_admission_methods.map((m) => (
                  <span
                    key={m}
                    className="px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold text-[11px]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Lý do nên chọn (1+4 Academic Bento Grid) */}
          {campusLifeMeta.reasonsToChoose && campusLifeMeta.reasonsToChoose.length > 0 && (
            <div className="md:col-span-2 rounded-[2px] border border-hairline bg-white overflow-hidden">
              <div className="px-5 py-3 bg-[#F8FAFC] border-b border-hairline flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-extrabold uppercase text-brand-deep flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-brand" aria-hidden="true" />
                  <span>Lý do nên chọn {matchingCampusFocus ? matchingCampusFocus.displayName : school.official_name}</span>
                </h2>
                <span className="text-[11px] font-semibold text-[#475569]">
                  {campusLifeMeta.isFlagshipVerified ? 'Tổng hợp từ hồ sơ công bố & đề án' : 'Tổng hợp từ dữ liệu kiểm định 2026'}
                </span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-hairline">
                {/* Featured Lead Pillar (1) */}
                <div className="lg:col-span-5 p-5 bg-surface-tint flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <span className="inline-block px-2 py-0.5 rounded-[2px] bg-brand-deep text-white text-[10px] font-bold uppercase tracking-wider">
                      {campusLifeMeta.reasonsToChoose[0].badge || 'Điểm nhấn cốt lõi'}
                    </span>
                    <h3 className="text-base font-extrabold text-[#0F172A] leading-snug">
                      {campusLifeMeta.reasonsToChoose[0].title}
                    </h3>
                    <p className="text-xs text-[#334155] leading-relaxed">
                      {campusLifeMeta.reasonsToChoose[0].detail}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-brand-tint text-[11px] font-semibold text-brand-deep">
                    Mã cơ sở: {matchingCampusFocus ? matchingCampusFocus.branchBadge : resolvedSchoolCode} · {matchingCampusFocus ? matchingCampusFocus.province : school.verified_province_city}
                  </div>
                </div>
                {/* 4 Supporting Pillars (2x2 Grid) */}
                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 -mr-[1px] -mb-[1px]">
                  {campusLifeMeta.reasonsToChoose.slice(1, 5).map((reason, idx) => (
                    <div
                      key={`${reason.title}-${idx}`}
                      className="p-4 border-r border-b border-hairline bg-white space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-bold text-brand">
                          0{idx + 2}
                        </span>
                        {reason.badge && (
                          <span className="px-1.5 py-0.5 rounded-[2px] bg-[#F8FAFC] border border-hairline text-[10px] font-semibold text-[#475569]">
                            {reason.badge}
                          </span>
                        )}
                      </div>
                      <h3 className="text-xs font-extrabold text-[#0F172A] leading-snug">
                        {reason.title}
                      </h3>
                      <p className="text-[11px] text-[#334155] leading-relaxed">
                        {reason.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Application Guide or Police Screening (Flattened 1-border hairline grid) */}
          <div className="md:col-span-2 rounded-[2px] border border-hairline bg-white overflow-hidden">
            {POLICE_INSTITUTION_CODES.has(school.code) ? (
              <>
                <div className="px-5 py-3 bg-[#FEE2E2] border-b border-[#FCA5A5]">
                  <h3 className="text-sm font-extrabold uppercase text-[#991B1B] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Các vòng Sơ tuyển Công an Nhân dân ({school.code})</span>
                  </h3>
                </div>
                <div className="divide-y divide-hairline">
                  {getPoliceScreeningGuidesFor(school.code).map((guide) => (
                    <div key={guide.id}>
                      <div className="px-5 py-2.5 bg-[#F8FAFC] border-b border-hairline font-bold text-brand-deep">
                        {guide.majorGroupTitle}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-hairline">
                        {guide.rounds.map((r) => (
                          <div key={r.stepNumber} className="p-3.5 space-y-1">
                            <div className="font-bold text-brand-deep">{r.title}</div>
                            <div className="text-[10px] text-[#92400E] font-semibold">{r.timing}</div>
                            <div className="text-[11px] text-[#475569]">{r.requirements[0]}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              (() => {
                const appGuide = buildSchoolApplicationGuide(school, schoolRecords, enrichedPolicy);
                return (
                  <>
                    <div className="px-5 py-3 bg-[#F8FAFC] border-b border-hairline flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold uppercase text-brand-deep flex items-center gap-1.5">
                        <FileText className="w-4 h-4" aria-hidden="true" />
                        <span>Hướng dẫn nộp hồ sơ tuyển sinh {ACTIVE_SEASON_YEAR}</span>
                      </h3>
                      <a
                        href={appGuide.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1"
                      >
                        <span>{appGuide.portalTypeLabel}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-hairline">
                      {appGuide.steps.map((st) => (
                        <div key={st.order} className="p-4 space-y-1">
                          <div className="font-bold text-brand-deep">{st.title}</div>
                          <div className="text-[10px] font-mono text-[#166534] break-all">{st.channel}</div>
                          <p className="text-[11px] text-[#334155]">{st.details}</p>
                        </div>
                      ))}
                    </div>
                  </>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* TAB 2: MAJORS & COMBINATIONS */}
      {profileTab === 'majors' && (
        <div className="space-y-4">
          {matchingCampusFocus && (isShowingSeparateBranchRecords || isShowingSharedFallbackForBranch) && (
            <div className="p-3 rounded-[2px] border border-brand-tint bg-surface-tint flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-brand-deep">
                {isShowingSeparateBranchRecords
                  ? `Đang lọc riêng ${branchMatchedRecords.length} chương trình tuyển sinh của ${matchingCampusFocus.shortBranchLabel}.`
                  : `Phân hiệu ${matchingCampusFocus.shortBranchLabel} chưa tách riêng bảng điểm chuẩn trên hệ thống — bảng bên dưới là dữ liệu chung của ${resolvedSchoolCode}.`}
              </span>
              <button
                type="button"
                onClick={() => onSelectCampus?.(undefined)}
                className="px-2.5 py-1 rounded-[2px] border border-brand bg-white text-brand-deep font-bold hover:bg-[#F8FAFC] cursor-pointer"
              >
                Xem toàn hệ thống ({resolvedSchoolCode})
              </button>
            </div>
          )}

          <AIMajorSchoolAssistant
            mode="school"
            contextId={school.code}
            contextName={school.official_name}
            records={activeScopeRecords}
            onSelectRecord={(rec) => setModalRecord(rec)}
            onSelectSchoolWithMajor={(_, majorName) => setMajorSearchQuery(majorName)}
          />

          <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={majorSearchQuery}
                onChange={(e) => setMajorSearchQuery(e.target.value)}
                placeholder="Tìm ngành, mã CT, tổ hợp (A00, D01...) tại trường này..."
                className="w-full pl-9 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['ALL', ...uniqueCombos.slice(0, 16)].map((combo) => (
                <button
                  key={combo}
                  type="button"
                  onClick={() => setSelectedComboFilter(combo)}
                  className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-bold cursor-pointer ${
                    selectedComboFilter === combo
                      ? 'bg-brand text-white border-brand'
                      : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                  }`}
                >
                  {combo === 'ALL' ? 'Tất cả tổ hợp' : formatComboBadgeLabel(combo)}
                </button>
              ))}
            </div>
          </div>

          <PortalTable dense title={`NGÀNH & CHƯƠNG TRÌNH TUYỂN SINH (${filteredSchoolRecords.length} MỤC)`}>
            <thead>
              <tr>
                <th>Ngành / Chương trình</th>
                <th>Phương thức</th>
                <th>Tổ hợp</th>
                <th className="text-right">2024</th>
                <th className="text-right">2025</th>
                <th className="text-right">2026</th>
                <th className="text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {filteredSchoolRecords.map((r) => {
                const threeYr = resolveThreeYearCutoffs(r, school);
                const cellClass = (c: typeof threeYr.year2026) =>
                  `text-right tabular-nums whitespace-nowrap ${
                    c.kind === 'exact'
                      ? c.isLatest
                        ? 'font-extrabold text-brand-deep'
                        : 'font-normal text-[#475569]'
                      : 'font-normal text-[#94A3B8]'
                  }`;
                return (
                <tr key={r.record_id}>
                  <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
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
                  <td className="text-right whitespace-nowrap space-x-2">
                    <button
                      type="button"
                      onClick={() => setModalRecord(r)}
                      className="text-brand font-bold hover:underline cursor-pointer"
                    >
                      Chi tiết
                    </button>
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
        </div>
      )}

      {/* TAB 3 (CTU-STYLE): CURRICULUM & COURSES */}
      {profileTab === 'curriculum' && (
        <CurriculumPortalModule
          schoolCode={resolvedSchoolCode}
          initialMajorHint={initialMajorSearch}
        />
      )}

      {/* TAB 4: SCORING & IELTS CONVERSION */}
      {profileTab === 'scoring' && (
        <div className="space-y-4">
          {enrichedPolicy?.language_cert_policy ? (
            <PortalTable
              title={`QUY ĐỔI CHỨNG CHỈ NGOẠI NGỮ (IELTS) — ${school.official_name.toUpperCase()}`}
            >
              <thead>
                <tr>
                  <th>Mức IELTS</th>
                  <th>Quy đổi thang 10</th>
                  <th>Điểm cộng thang 30</th>
                </tr>
              </thead>
              <tbody>
                {enrichedPolicy.language_cert_policy.ielts_table.map((row, idx) => (
                  <tr key={`${row.band}-${idx}`}>
                    <td className="font-bold">{row.band}</td>
                    <td className="font-mono font-bold text-brand-deep tabular-nums">
                      {row.score10 && row.score10 > 0 ? `${row.score10} / 10` : '—'}
                    </td>
                    <td className="font-mono font-bold text-[#166534] tabular-nums">
                      {row.bonus30 && row.bonus30 > 0 ? `+${row.bonus30}đ` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </PortalTable>
          ) : (
            <EmptyStateBanner
              variant="empty"
              title="Áp dụng quy chế tính điểm chung Thông tư 06/2026/TT-BGDĐT"
              description="Nhấn nút Tính điểm vào trường để mở Máy tính 36 công thức với đầy đủ quy đổi."
              actionLabel="Mở Máy tính điểm"
              onAction={() => onCalculateScore(schoolRecords[0]?.record_id || '')}
            />
          )}
        </div>
      )}

      {/* TAB 5: HISTORICAL CUTOFFS (3 CONSECUTIVE YEARS: 2024 · 2025 · 2026) */}
      {profileTab === 'cutoffs' && (() => {
        const threeYearSummary = resolveSchoolThreeYearSummary(school);
        return (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 border border-hairline rounded-[2px] divide-y md:divide-y-0 md:divide-x divide-hairline bg-white">
            <div className="p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Tổng hợp năm 2024</div>
              <div className="font-mono font-bold text-[#0F172A] mt-0.5">{threeYearSummary.summary2024}</div>
            </div>
            <div className="p-3.5">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Tổng hợp năm 2025</div>
              <div className="font-mono font-bold text-brand-deep mt-0.5">{threeYearSummary.summary2025}</div>
            </div>
            <div className="p-3.5 bg-surface-tint">
              <div className="text-[10px] font-bold uppercase text-[#475569]">Tổng hợp năm 2026</div>
              <div className="font-mono font-extrabold text-brand-deep mt-0.5">{threeYearSummary.summary2026}</div>
            </div>
          </div>

          {matchingCampusFocus && (isShowingSeparateBranchRecords || isShowingSharedFallbackForBranch) && (
            <div className="p-3 rounded-[2px] border border-brand-tint bg-surface-tint flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-brand-deep">
                {isShowingSeparateBranchRecords
                  ? `Đang hiển thị riêng ${branchMatchedRecords.length} chương trình của ${matchingCampusFocus.shortBranchLabel}.`
                  : `Phân hiệu ${matchingCampusFocus.shortBranchLabel} dùng chung bảng điểm chuẩn hệ thống của ${resolvedSchoolCode}.`}
              </span>
              <button
                type="button"
                onClick={() => onSelectCampus?.(undefined)}
                className="px-2.5 py-1 rounded-[2px] border border-brand bg-white text-brand-deep font-bold hover:bg-[#F8FAFC] cursor-pointer"
              >
                Xem toàn hệ thống ({resolvedSchoolCode})
              </button>
            </div>
          )}

          <PortalTable dense title={`ĐIỂM CHUẨN 3 NĂM LIÊN TIẾP 2024 – 2026 (${activeScopeRecords.length} CHƯƠNG TRÌNH)`}>
            <thead>
              <tr>
                <th>Ngành / Chương trình</th>
                <th>Phương thức</th>
                <th>Thang điểm</th>
                <th className="text-right">Điểm 2024</th>
                <th className="text-right">Điểm 2025</th>
                <th className="text-right">Điểm 2026</th>
                <th className="text-right">Nam / Nữ (CAND)</th>
              </tr>
            </thead>
            <tbody>
              {activeScopeRecords.slice(0, cutoffsVisibleCount).map((r) => {
                const threeYr = resolveThreeYearCutoffs(r, school);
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
                  <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
                  <td>{formatAdmissionMethod(r.method_id)}</td>
                  <td>Thang {r.scale_max || 30}</td>
                  <td title={threeYr.year2024.note} className={cellClass(threeYr.year2024)}>
                    {threeYr.year2024.display}
                  </td>
                  <td title={threeYr.year2025.note} className={cellClass(threeYr.year2025)}>
                    {threeYr.year2025.display}
                  </td>
                  <td title={threeYr.year2026.note} className={cellClass(threeYr.year2026)}>
                    {threeYr.year2026.display}
                  </td>
                  <td className="text-right font-mono text-[11px] text-[#475569]">
                    {typeof r.cutoff_male === 'number' || typeof r.cutoff_female === 'number'
                      ? `Nam ${r.cutoff_male ?? '—'} / Nữ ${r.cutoff_female ?? '—'}`
                      : 'Chung'}
                  </td>
                </tr>
                );
              })}
            </tbody>
          </PortalTable>
          {schoolRecords.length > cutoffsVisibleCount && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setCutoffsVisibleCount((c) => c + 24)}
                className="px-4 py-2 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
              >
                Xem thêm điểm chuẩn ({cutoffsVisibleCount}/{schoolRecords.length})
              </button>
            </div>
          )}
        </div>
        );
      })()}

      {/* TAB 6: TUITION */}
      {profileTab === 'tuition' && (
        <div className="space-y-4">
          <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold uppercase text-brand-deep">
                Mức học phí công bố — {matchingCampusFocus ? matchingCampusFocus.displayName : school.official_name}
              </h3>
              <span className={`px-2.5 py-1 rounded-[2px] border font-bold ${tuitionProfile.color}`}>
                {matchingCampusFocus ? matchingCampusFocus.tuitionText : tuitionProfile.shortRange}
              </span>
            </div>
            {matchingCampusFocus?.tuitionNote && (
              <div className="p-2.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-semibold">
                • <strong>Biểu phí cơ sở [{matchingCampusFocus.branchBadge}]:</strong> {matchingCampusFocus.tuitionNote}
              </div>
            )}
            <div>• <strong>Chương trình chuẩn:</strong> {tuitionProfile.standardDesc}</div>
            <div>• <strong>Chương trình tiên tiến / CLC:</strong> {tuitionProfile.clcDesc}</div>
            <div>• <strong>Sinh hoạt phí ước tính:</strong> {tuitionProfile.livingCostDesc}</div>
          </div>

          <PerMajorSemesterTuitionTable
            schoolName={matchingCampusFocus ? matchingCampusFocus.displayName : school.official_name}
            rows={buildPerMajorSemesterTuitionRows(school, schoolRecords, matchingCampusFocus)}
            semesterBillingOverview={campusLifeMeta.semesterBillingOverview}
            compact
          />

          {enrichedPolicy && enrichedPolicy.scholarships.length > 0 && (
            <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
              <div className="px-5 py-3 bg-[#F8FAFC] border-b border-hairline flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-extrabold text-sm text-brand-deep flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Học bổng, Cách nộp &amp; Trang đăng ký ({enrichedPolicy.scholarships.length} gói)</span>
                </h4>
                {enrichedPolicy.scholarships.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setShowAllScholarships((prev) => !prev)}
                    className="text-xs font-bold text-brand hover:underline cursor-pointer"
                  >
                    {showAllScholarships
                      ? 'Thu gọn học bổng'
                      : `Xem thêm ${enrichedPolicy.scholarships.length - 2} gói học bổng`}
                  </button>
                )}
              </div>
              <div className="overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 -mr-[1px] -mb-[1px]">
                  {(showAllScholarships
                    ? enrichedPolicy.scholarships
                    : enrichedPolicy.scholarships.slice(0, 2)
                  ).map((s, idx) => {
                    const targetScholUrl =
                      s.scholarship_url || enrichedPolicy.source_url || school.official_scheme_or_cutoff_url;
                    return (
                      <div key={`${s.name}-${idx}`} className="p-4 border-r border-b border-hairline space-y-2">
                        <div className="font-bold text-sm text-brand-deep">{s.name}</div>
                        <div className="font-mono font-bold text-[#166534] bg-[#DCFCE7] border border-[#86EFAC] inline-block px-2 py-0.5 rounded-[2px]">
                          {s.value_summary}
                        </div>
                        <p className="text-[11px] text-[#334155]">
                          <strong>Điều kiện:</strong> {s.eligibility}
                        </p>
                        {s.how_to_apply && (
                          <p className="text-[11px] text-[#334155]">
                            <strong>Cách nộp:</strong> {s.how_to_apply}
                          </p>
                        )}
                        <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          {s.submission_method && (
                            <span className="px-2 py-0.5 rounded-[2px] bg-[#F8FAFC] border border-hairline font-semibold text-[#475569]">
                              Phương thức: {s.submission_method}
                            </span>
                          )}
                          {targetScholUrl && (
                            <a
                              href={targetScholUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-bold text-brand hover:underline"
                            >
                              <span>Trang học bổng trường</span>
                              <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 7: CAMPUSES */}
      {profileTab === 'campuses' && (
        <div className="rounded-[2px] border border-hairline bg-white overflow-hidden">
          <div className="px-5 py-3 bg-[#F8FAFC] border-b border-hairline">
            <h3 className="text-sm font-extrabold uppercase text-brand-deep">
              Trụ sở chính &amp; Phân hiệu đào tạo
            </h3>
          </div>
          <div className="divide-y divide-hairline">
            <div className="p-4 bg-surface-tint space-y-1">
              <div className="font-bold text-brand-deep">1. Trụ sở chính đăng ký Bộ GD&amp;ĐT:</div>
              <div>{school.detailed_address_and_history}</div>
              <div className="font-semibold text-[#0F172A]">Tỉnh/Thành phố: {school.verified_province_city}</div>
            </div>
            <div className="overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 -mr-[1px] -mb-[1px]">
              {getCampusesForInstitution(resolvedSchoolCode).map((c, idx) => (
                <div
                  key={c.campusId}
                  className={`p-4 border-r border-b border-hairline ${
                    focusedCampusId === c.campusId ? 'bg-surface-tint' : 'bg-white'
                  }`}
                >
                  <div className="font-bold text-brand-deep">
                    {idx + 2}. {c.shortBranchLabel} [{c.branchBadge}]
                  </div>
                  <div className="text-[#334155] mt-1">{c.address}</div>
                  {c.tuitionText && (
                    <div className="text-[11px] font-semibold text-[#166534] mt-1">
                      Học phí cơ sở: {c.tuitionText}
                    </div>
                  )}
                </div>
              ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: CAMPUS LIFE & LIVE RESEARCH */}
      {profileTab === 'campus_life' && (
        <SchoolCampusLifeAndTuitionTab
          school={school}
          enrichedPolicy={enrichedPolicy ?? undefined}
          schoolRecords={schoolRecords}
          campusFocus={matchingCampusFocus}
        />
      )}

      <MajorQuickDetailModal
        isOpen={Boolean(modalRecord)}
        onClose={() => setModalRecord(null)}
        record={modalRecord}
        schoolName={school.official_name}
        onCalculateScore={onCalculateScore}
        onOpenAIChat={onOpenAIChat}
      />
    </div>
  );
};
