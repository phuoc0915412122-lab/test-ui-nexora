import React, { useMemo, useState } from 'react';
import { Bookmark, ExternalLink, Plus } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { formatInstitutionStatus, formatSectorName } from '../../utils/admissionsFormatters';
import { getVerifiedSchoolTuitionProfile } from '../../utils/tuitionProfileResolver';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';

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

      {savedUnis.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Chưa có trường nào trong bảng so sánh"
          description="Chọn trường từ menu phía trên hoặc nhấn nút Lưu trường ở Danh bạ 300 trường để đối chiếu song song."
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
    </div>
  );
};
