import React, { useMemo, useState } from 'react';
import { ExternalLink, MapPin, Search } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { getCampusesForInstitution } from '../../data/campusNetworkCatalog';
import { SORTED_PROVINCES_34, normalizeProvinceKey, removeVietnameseTones } from '../../services/unifiedSearchEngine';
import { formatAdmissionMethod } from '../../utils/admissionsFormatters';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { resolveThreeYearCutoffs } from '../../data/historicalCutoffs3Years';
import { getPrimaryAcronym, getSearchAliasesForCode } from '../../data/universityAcronyms';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { Reveal } from '../../ui/motion/Reveal';

interface CutoffsPageProps {
  onSelectSchool: (code: string, campusId?: string) => void;
}

export const CutoffsPage: React.FC<CutoffsPageProps> = ({ onSelectSchool }) => {
  const [scaleFilter, setScaleFilter] = useState<
    'ALL' | 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_10'
  >('ALL');
  const [provinceFilter, setProvinceFilter] = useState<string>('ALL');
  const [searchCutoff, setSearchCutoff] = useState('');
  const [sortScore, setSortScore] = useState<'default' | 'desc' | 'asc'>('default');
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
        const aliasesText = getSearchAliasesForCode(r.institution_code).join(' ');
        const haystack = removeVietnameseTones(
          [
            r.institution_code,
            aliasesText,
            inst?.official_name || '',
            r.audited_major_name,
            campusDisplay,
            campuses.map((c) => `${c.shortBranchLabel} ${c.branchBadge} ${c.province}`).join(' '),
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

  const sortedRecords = useMemo(() => {
    if (sortScore === 'default') return records;
    return [...records].sort((a, b) => {
      const va = Number(a.record.audited_official_cutoff) || 0;
      const vb = Number(b.record.audited_official_cutoff) || 0;
      return sortScore === 'desc' ? vb - va : va - vb;
    });
  }, [records, sortScore]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`ĐIỂM CHUẨN 3 NĂM (${ACTIVE_SEASON_YEAR - 2}–${ACTIVE_SEASON_YEAR})`}
          subtitle="Hiển thị 3 năm liên tiếp 2024 – 2025 – 2026 theo từng thang điểm (30, 40, 100, 10) và phân hiệu / 34 tỉnh thành."
        />
      </Reveal>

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
            {SORTED_PROVINCES_34.map((prov) => (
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
          <PortalTable
            dense
            title={`BẢNG ĐIỂM CHUẨN ĐỐI SOÁT 2024 – 2026 (${records.length.toLocaleString('vi-VN')} BẢN GHI)`}
          >
            <thead>
              <tr>
                <th>Mã trường</th>
                <th>Ngành &amp; Chương trình</th>
                <th>Cơ sở / Tỉnh</th>
                <th>Phương thức</th>
                <th>Tổ hợp</th>
                <th>Thang</th>
                <th className="text-right">2024</th>
                <th className="text-right">2025</th>
                <th className="text-right">
                  <button
                    type="button"
                    onClick={() =>
                      setSortScore((prev) =>
                        prev === 'default' ? 'desc' : prev === 'desc' ? 'asc' : 'default'
                      )
                    }
                    className="inline-flex items-center gap-1 font-bold hover:underline cursor-pointer"
                    title="Sắp xếp theo điểm chuẩn 2026"
                  >
                    <span>2026</span>
                    <span className="font-mono text-[10px]">
                      {sortScore === 'desc' ? '↓' : sortScore === 'asc' ? '↑' : '↕'}
                    </span>
                  </button>
                </th>
                <th className="text-right">Nguồn</th>
              </tr>
            </thead>
            <tbody>
              {sortedRecords.slice(0, limit).map(({ record: r, inst, matchedCampus, campusDisplay }) => {
                const effectiveUrl = matchedCampus?.officialUrl || r.source_url || inst?.official_scheme_or_cutoff_url || '';
                const linkMeta = classifyAdmissionsLink(effectiveUrl, inst?.url_type);
                const combos = r.subject_combinations || [];
                const comboText =
                  combos.length === 0
                    ? 'Theo Đề án'
                    : combos.length <= 4
                      ? combos.join(', ')
                      : `${combos.slice(0, 4).join(', ')} +${combos.length - 4}`;
                const threeYr = resolveThreeYearCutoffs(r, inst);
                const acronym = getPrimaryAcronym(r.institution_code);
                const codeLabel = matchedCampus
                  ? matchedCampus.branchBadge
                  : acronym && acronym !== r.institution_code
                    ? `${r.institution_code} (${acronym})`
                    : r.institution_code;
                return (
                  <tr key={r.record_id}>
                    <td>
                      <button
                        type="button"
                        onClick={() => onSelectSchool(r.institution_code, matchedCampus?.campusId)}
                        className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer text-left whitespace-nowrap"
                      >
                        {codeLabel}
                      </button>
                    </td>
                    <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
                    <td className="text-[11px] text-[#334155]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-brand shrink-0" aria-hidden="true" />
                        <span>{campusDisplay}</span>
                      </span>
                    </td>
                    <td>{formatAdmissionMethod(r.method_id, r.audited_official_scale, r.formula_id)}</td>
                    <td className="font-mono text-[11px] text-[#334155] whitespace-nowrap">{comboText}</td>
                    <td className="whitespace-nowrap font-mono text-[11px]">
                      {r.audited_official_scale === 'THANG_100'
                        ? '100đ'
                        : r.audited_official_scale === 'THANG_40'
                          ? '40đ'
                          : r.audited_official_scale === 'THANG_10'
                            ? '10đ'
                            : '30đ'}
                    </td>
                    <td
                      title={threeYr.year2024.note}
                      className={`text-right font-mono tabular-nums whitespace-nowrap ${
                        threeYr.year2024.kind === 'exact'
                          ? threeYr.year2024.isLatest
                            ? 'font-extrabold text-brand-deep'
                            : 'font-normal text-[#475569]'
                          : 'font-normal text-[#94A3B8]'
                      }`}
                    >
                      {threeYr.year2024.display}
                    </td>
                    <td
                      title={threeYr.year2025.note}
                      className={`text-right font-mono tabular-nums whitespace-nowrap ${
                        threeYr.year2025.kind === 'exact'
                          ? threeYr.year2025.isLatest
                            ? 'font-extrabold text-brand-deep'
                            : 'font-normal text-[#475569]'
                          : 'font-normal text-[#94A3B8]'
                      }`}
                    >
                      {threeYr.year2025.display}
                    </td>
                    <td
                      title={threeYr.year2026.note}
                      className={`text-right font-mono tabular-nums whitespace-nowrap ${
                        threeYr.year2026.kind === 'exact'
                          ? threeYr.year2026.isLatest
                            ? 'font-extrabold text-brand-deep'
                            : 'font-normal text-[#475569]'
                          : 'font-normal text-[#94A3B8]'
                      }`}
                    >
                      {threeYr.year2026.display}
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

          {sortedRecords.length > limit && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setLimit((prev) => prev + 30)}
                className="px-4 py-2 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
              >
                Xem thêm điểm chuẩn ({limit}/{sortedRecords.length})
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
