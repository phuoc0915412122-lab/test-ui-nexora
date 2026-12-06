import React, { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Search } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { getCampusesForInstitution } from '../../data/campusNetworkCatalog';
import { PROVINCES_34, normalizeProvinceKey, removeVietnameseTones } from '../../services/unifiedSearchEngine';
import { formatAdmissionMethod } from '../../utils/admissionsFormatters';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';

interface CutoffsPageProps {
  onSelectSchool: (code: string, campusId?: string) => void;
}

export const CutoffsPage: React.FC<CutoffsPageProps> = ({ onSelectSchool }) => {
  const [scaleFilter, setScaleFilter] = useState<
    'ALL' | 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_10'
  >('ALL');
  const [provinceFilter, setProvinceFilter] = useState<string>('ALL');
  const [searchCutoff, setSearchCutoff] = useState('');
  const [limit, setLimit] = useState(30);

  const instMap = useMemo(() => {
    const map = new Map<string, (typeof AUDITED_INSTITUTIONS_300)[number]>();
    for (const u of AUDITED_INSTITUTIONS_300) {
      map.set(u.institution_code.toUpperCase(), u);
    }
    return map;
  }, []);

  const scaleCounts = useMemo(() => {
    const counts = {
      ALL: AUDITED_MAJOR_METHOD_SCORING_DB.length,
      THANG_30: 0,
      THANG_40: 0,
      THANG_100: 0,
      THANG_10: 0,
    };
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (r.audited_official_scale === 'THANG_30') counts.THANG_30++;
      else if (r.audited_official_scale === 'THANG_40') counts.THANG_40++;
      else if (r.audited_official_scale === 'THANG_100') counts.THANG_100++;
      else if (r.audited_official_scale === 'THANG_10') counts.THANG_10++;
    }
    return counts;
  }, []);

  const records = useMemo(() => {
    const q = removeVietnameseTones(searchCutoff.trim());
    const targetProvKey = provinceFilter !== 'ALL' ? normalizeProvinceKey(provinceFilter) : '';

    return AUDITED_MAJOR_METHOD_SCORING_DB.flatMap((r) => {
      const matchScale = scaleFilter === 'ALL' || r.audited_official_scale === scaleFilter;
      if (!matchScale) return [];

      const inst = instMap.get(r.institution_code.toUpperCase());
      const campuses = getCampusesForInstitution(r.institution_code);
      const isConcatenatedMultiCampus = /[\/&]/.test(r.campus_location || '');
      const rowLocNorm = removeVietnameseTones(r.campus_location || '');

      let matchedCampus: (typeof campuses)[number] | undefined;
      // Match specific sub-campus qualifiers embedded in r.campus_location (e.g. TCT Hòa An / Sóc Trăng)
      if (campuses.length > 0 && !isConcatenatedMultiCampus && rowLocNorm) {
        matchedCampus = campuses.find((c) => {
          const shortNorm = removeVietnameseTones(c.shortBranchLabel.replace(/\([^)]*\)/g, '').trim());
          return shortNorm.length >= 4 && rowLocNorm.includes(shortNorm);
        });
      }

      if (targetProvKey) {
        if (campuses.length > 0 && isConcatenatedMultiCampus) {
          matchedCampus = campuses.find((c) => {
            const cKey = normalizeProvinceKey(c.province);
            return cKey === targetProvKey || cKey.includes(targetProvKey) || targetProvKey.includes(cKey);
          });
          if (!matchedCampus) return [];
        } else {
          const rowProvKey = normalizeProvinceKey(r.campus_location || inst?.verified_province_city || '');
          const campusHit =
            matchedCampus ||
            campuses.find((c) => {
              const cKey = normalizeProvinceKey(c.province);
              return cKey === targetProvKey || cKey.includes(targetProvKey) || targetProvKey.includes(cKey);
            });
          const rowMatch =
            Boolean(rowProvKey) &&
            (rowProvKey === targetProvKey ||
              rowProvKey.includes(targetProvKey) ||
              targetProvKey.includes(rowProvKey));
          if (!rowMatch && (!campusHit || (r.campus_location && !isConcatenatedMultiCampus && !rowMatch))) {
            return [];
          }
          if (!matchedCampus && campusHit && !isConcatenatedMultiCampus && rowMatch) {
            matchedCampus = campusHit;
          }
        }
      } else if (q && campuses.length > 1 && !matchedCampus) {
        // When searching e.g. "FPT Cần Thơ" or "CMC Hồ Chí Minh" under "Cả nước", bind matching campus
        const qTokens = q.split(/\s+/).filter((t) => t.length >= 2);
        const searchHit = campuses.find((c) => {
          const cNorm = removeVietnameseTones(`${c.shortBranchLabel} ${c.province}`);
          return qTokens.some(
            (tok) =>
              tok !== removeVietnameseTones(r.institution_code) &&
              cNorm.includes(tok) &&
              tok.length >= 3
          );
        });
        if (searchHit) {
          matchedCampus = searchHit;
        }
      }

      const campusDisplay = matchedCampus
        ? `${matchedCampus.shortBranchLabel} · ${matchedCampus.province}`
        : r.campus_location || inst?.verified_province_city || 'Việt Nam';

      if (q) {
        const haystack = removeVietnameseTones(
          [
            r.institution_code,
            inst?.official_name || '',
            r.audited_major_name,
            campusDisplay,
            campuses.map((c) => `${c.shortBranchLabel} ${c.province}`).join(' '),
          ].join(' ')
        );
        if (!haystack.includes(q)) return [];
      }

      return [
        {
          record: r,
          inst,
          matchedCampus,
          campusDisplay,
        },
      ];
    });
  }, [scaleFilter, provinceFilter, searchCutoff, instMap]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <SectionHeader
        as="h1"
        title={`ĐIỂM CHUẨN TUYỂN SINH ĐẠI HỌC (${ACTIVE_SEASON_YEAR - 1}–${ACTIVE_SEASON_YEAR})`}
        subtitle="Phân tách rõ hệ thang điểm 30, 40, 100 và 10 theo từng cơ sở / 34 tỉnh thành mới để đối chiếu chính xác giữa các phương thức."
      />

      <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: `Tất cả (${scaleCounts.ALL.toLocaleString('vi-VN')})` },
            { id: 'THANG_30', label: `Thang 30 (${scaleCounts.THANG_30.toLocaleString('vi-VN')})` },
            { id: 'THANG_40', label: `Thang 40 (${scaleCounts.THANG_40.toLocaleString('vi-VN')})` },
            { id: 'THANG_100', label: `Thang 100 (${scaleCounts.THANG_100.toLocaleString('vi-VN')})` },
            { id: 'THANG_10', label: `Thang 10 (${scaleCounts.THANG_10.toLocaleString('vi-VN')})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setScaleFilter(tab.id as any);
                setLimit(30);
              }}
              className={`px-3 py-1.5 rounded-[2px] border font-bold text-xs cursor-pointer ${
                scaleFilter === tab.id
                  ? 'bg-brand text-white border-brand'
                  : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <select
            value={provinceFilter}
            onChange={(e) => {
              setProvinceFilter(e.target.value);
              setLimit(30);
            }}
            aria-label="Lọc theo 34 tỉnh thành mới"
            className="px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold sm:w-56"
          >
            <option value="ALL">Cả nước (34 Tỉnh/Thành mới)</option>
            {PROVINCES_34.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchCutoff}
              onChange={(e) => {
                setSearchCutoff(e.target.value);
                setLimit(30);
              }}
              placeholder="Lọc mã trường, ngành hoặc cơ sở..."
              className="w-full pl-8 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs"
            />
          </div>
        </div>
      </div>

      {records.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Không có bản ghi điểm chuẩn phù hợp"
          description="Thử xóa từ khóa, đổi tỉnh/thành hoặc chuyển sang thang điểm khác."
          actionLabel="Đặt lại bộ lọc"
          onAction={() => {
            setScaleFilter('ALL');
            setProvinceFilter('ALL');
            setSearchCutoff('');
          }}
        />
      ) : (
        <>
          <PortalTable title={`BẢNG ĐIỂM CHUẨN ĐỐI SOÁT (${records.length.toLocaleString('vi-VN')} BẢN GHI)`}>
            <thead>
              <tr>
                <th>Mã trường</th>
                <th>Ngành &amp; Chương trình</th>
                <th>Cơ sở / Tỉnh</th>
                <th>Phương thức</th>
                <th>Thang điểm</th>
                <th className="text-right">Điểm chuẩn</th>
                <th className="text-right">Nguồn tuyển sinh</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, limit).map(({ record: r, inst, matchedCampus, campusDisplay }) => {
                const effectiveUrl = matchedCampus?.officialUrl || r.source_url || inst?.official_scheme_or_cutoff_url || '';
                const linkMeta = classifyAdmissionsLink(effectiveUrl, inst?.url_type);
                return (
                  <tr key={r.record_id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => onSelectSchool(r.institution_code, matchedCampus?.campusId)}
                        className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer"
                      >
                        {matchedCampus ? matchedCampus.branchBadge : r.institution_code}
                      </button>
                    </td>
                    <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
                    <td className="text-[11px] text-[#334155]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-brand shrink-0" aria-hidden="true" />
                        <span>{campusDisplay}</span>
                      </span>
                    </td>
                    <td>{formatAdmissionMethod(r.method_id)}</td>
                    <td className="whitespace-nowrap">
                      {r.audited_official_scale === 'THANG_100'
                        ? '100 điểm'
                        : r.audited_official_scale === 'THANG_40'
                          ? '40 điểm'
                          : r.audited_official_scale === 'THANG_10'
                            ? '10 điểm'
                            : '30 điểm'}
                    </td>
                    <td className="text-right font-mono font-extrabold text-brand-deep tabular-nums">
                      {r.audited_official_cutoff}
                    </td>
                    <td className="text-right whitespace-nowrap">
                      <a
                        href={effectiveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-brand font-bold hover:underline"
                      >
                        <span>{linkMeta.label}</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </PortalTable>

          {records.length > limit && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((prev) => prev + 30)}
                className="px-4 py-2 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
              >
                Xem thêm điểm chuẩn ({limit}/{records.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
