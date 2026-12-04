import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { formatAdmissionMethod } from '../../utils/admissionsFormatters';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';

interface CutoffsPageProps {
  onSelectSchool: (code: string) => void;
}

export const CutoffsPage: React.FC<CutoffsPageProps> = ({ onSelectSchool }) => {
  const [scaleFilter, setScaleFilter] = useState<
    'ALL' | 'THANG_30' | 'THANG_40' | 'THANG_100' | 'THANG_1200'
  >('ALL');
  const [searchCutoff, setSearchCutoff] = useState('');
  const [limit, setLimit] = useState(30);

  const scaleCounts = useMemo(() => {
    const counts = {
      ALL: AUDITED_MAJOR_METHOD_SCORING_DB.length,
      THANG_30: 0,
      THANG_40: 0,
      THANG_100: 0,
      THANG_1200: 0,
    };
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      if (r.audited_official_scale === 'THANG_30') counts.THANG_30++;
      else if (r.audited_official_scale === 'THANG_40') counts.THANG_40++;
      else if (r.audited_official_scale === 'THANG_100') counts.THANG_100++;
      else if (r.audited_official_scale === 'THANG_1200') counts.THANG_1200++;
    }
    return counts;
  }, []);

  const records = useMemo(() => {
    const q = searchCutoff.toLowerCase().trim();
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => {
      const matchScale = scaleFilter === 'ALL' || r.audited_official_scale === scaleFilter;
      const matchSearch =
        !q ||
        r.institution_code.toLowerCase().includes(q) ||
        r.audited_major_name.toLowerCase().includes(q);
      return matchScale && matchSearch;
    });
  }, [scaleFilter, searchCutoff]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <SectionHeader
        as="h1"
        title={`ĐIỂM CHUẨN TUYỂN SINH ĐẠI HỌC (${ACTIVE_SEASON_YEAR - 1}–${ACTIVE_SEASON_YEAR})`}
        subtitle="Phân tách rõ hệ thang điểm 30, 40, 100 và 1200 để tránh sai lệch khi đối chiếu giữa các phương thức."
      />

      <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'ALL', label: `Tất cả (${scaleCounts.ALL.toLocaleString('vi-VN')})` },
            { id: 'THANG_30', label: `Thang 30 (${scaleCounts.THANG_30.toLocaleString('vi-VN')})` },
            { id: 'THANG_40', label: `Thang 40 (${scaleCounts.THANG_40.toLocaleString('vi-VN')})` },
            { id: 'THANG_100', label: `Thang 100 (${scaleCounts.THANG_100.toLocaleString('vi-VN')})` },
            { id: 'THANG_1200', label: `Thang 1200 (${scaleCounts.THANG_1200.toLocaleString('vi-VN')})` },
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

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={searchCutoff}
            onChange={(e) => {
              setSearchCutoff(e.target.value);
              setLimit(30);
            }}
            placeholder="Lọc mã trường hoặc tên ngành..."
            className="w-full pl-8 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs"
          />
        </div>
      </div>

      {records.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Không có bản ghi điểm chuẩn phù hợp"
          description="Thử xóa từ khóa hoặc chuyển sang thang điểm khác."
          actionLabel="Đặt lại bộ lọc"
          onAction={() => {
            setScaleFilter('ALL');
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
                <th>Phương thức</th>
                <th>Thang điểm</th>
                <th className="text-right">Điểm chuẩn</th>
                <th className="text-right">Nguồn đề án</th>
              </tr>
            </thead>
            <tbody>
              {records.slice(0, limit).map((r) => (
                <tr key={r.record_id}>
                  <td>
                    <button
                      type="button"
                      onClick={() => onSelectSchool(r.institution_code)}
                      className="font-mono font-extrabold text-brand-deep hover:underline cursor-pointer"
                    >
                      {r.institution_code}
                    </button>
                  </td>
                  <td className="font-semibold text-[#0F172A]">{r.audited_major_name}</td>
                  <td>{formatAdmissionMethod(r.method_id)}</td>
                  <td className="whitespace-nowrap">
                    {r.audited_official_scale === 'THANG_100'
                      ? '100 điểm'
                      : r.audited_official_scale === 'THANG_40'
                        ? '40 điểm'
                        : r.audited_official_scale === 'THANG_1200'
                          ? '1200 điểm'
                          : '30 điểm'}
                  </td>
                  <td className="text-right font-mono font-extrabold text-brand-deep tabular-nums">
                    {r.audited_official_cutoff}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    <a
                      href={r.source_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-brand font-bold hover:underline"
                    >
                      <span>Đề án</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </td>
                </tr>
              ))}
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
