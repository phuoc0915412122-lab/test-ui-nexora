import React, { useMemo, useState } from 'react';
import { ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { AUDITED_SOURCE_REGISTRY } from '../../data/admissionsAuditedEngine';
import { removeVietnameseTones } from '../../services/unifiedSearchEngine';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { classifyAdmissionsLink } from '../../utils/admissionsLinkHelper';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalTable } from '../../ui/PortalTable';
import { Reveal } from '../../ui/motion/Reveal';

interface LegalSourcesPageProps {
  onOpenModal: () => void;
}

const formatLegalLinkLabel = (url: string): string => {
  const lower = String(url || '').toLowerCase();
  if (lower.includes('danh-sach-cac-co-so-giao-duc')) return 'Danh bạ Bộ GD&ĐT';
  if (lower.includes('moet.gov.vn')) return 'Cổng Bộ GD&ĐT';
  if (lower.includes('bocongan.gov.vn')) return 'Cổng Bộ Công an';
  if (lower.includes('chinhphu.vn') || lower.includes('vbpl.vn')) return 'Cổng Chính phủ';
  if (lower.includes('vnu.edu.vn') || lower.includes('vnuhcm.edu.vn')) return 'Cổng ĐHQG';
  return classifyAdmissionsLink(url).label;
};

export const LegalSourcesPage: React.FC<LegalSourcesPageProps> = ({ onOpenModal }) => {
  const [sourceQuery, setSourceQuery] = useState('');
  const [visibleSourceCount, setVisibleSourceCount] = useState(12);

  const primarySources = useMemo(() => {
    const q = removeVietnameseTones(sourceQuery);
    return AUDITED_SOURCE_REGISTRY.filter(
      (s) =>
        s.tier !== 'TIER_3_SECONDARY_AUDITED' &&
        (!q ||
          removeVietnameseTones(s.source_id).includes(q) ||
          removeVietnameseTones(s.issuing_organization).includes(q) ||
          removeVietnameseTones(s.document_title).includes(q) ||
          removeVietnameseTones(s.exact_evidence_supported).includes(q))
    );
  }, [sourceQuery]);

  const secondarySources = useMemo(() => {
    const q = removeVietnameseTones(sourceQuery);
    return AUDITED_SOURCE_REGISTRY.filter(
      (s) =>
        s.tier === 'TIER_3_SECONDARY_AUDITED' &&
        (!q ||
          removeVietnameseTones(s.source_id).includes(q) ||
          removeVietnameseTones(s.issuing_organization).includes(q) ||
          removeVietnameseTones(s.document_title).includes(q))
    );
  }, [sourceQuery]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`SỔ ĐĂNG KÝ ${AUDITED_SOURCE_REGISTRY.length} NGUỒN PHÁP LÝ & NHẬT KÝ ĐỐI SOÁT (${ACTIVE_SEASON_YEAR})`}
          subtitle="Tách bạch văn bản quy phạm pháp luật cấp Bộ / Đề án chính thức các trường (Cấp 1–2) với nguồn đối chiếu thứ cấp (Cấp 3)."
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#475569] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  type="search"
                  value={sourceQuery}
                  onChange={(e) => {
                    setSourceQuery(e.target.value);
                    setVisibleSourceCount(12);
                  }}
                  placeholder="Tìm văn bản / cơ quan..."
                  className="pl-8 pr-3 py-1.5 rounded border border-[#B8C4D0] bg-white text-xs"
                />
              </div>
              <button
                type="button"
                onClick={onOpenModal}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] bg-brand text-white font-bold cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xem Quy chuẩn</span>
              </button>
            </div>
          }
        />
      </Reveal>

      <PortalTable
        title={`CẤP 1 & CẤP 2: VĂN BẢN BỘ GD&ĐT / BỘ CÔNG AN & ĐỀ ÁN CHÍNH THỨC (${primarySources.length})`}
      >
        <thead>
          <tr>
            <th>Mã nguồn</th>
            <th>Cơ quan ban hành</th>
            <th>Tiêu đề văn bản</th>
            <th>Ngày công bố</th>
            <th>Nội dung căn cứ</th>
            <th>Liên kết</th>
          </tr>
        </thead>
        <tbody>
          {primarySources.slice(0, visibleSourceCount).map((s) => (
            <tr key={s.source_id}>
              <td className="font-mono font-bold text-brand-deep max-w-[140px] break-words">{s.source_id}</td>
              <td className="max-w-[160px] break-words">{s.issuing_organization}</td>
              <td className="font-bold text-[#0F172A] max-w-[200px] break-words">{s.document_title}</td>
              <td className="font-mono whitespace-nowrap">{s.publication_date}</td>
              <td className="text-[11px] text-[#334155] max-w-[240px] break-words">{s.exact_evidence_supported}</td>
              <td className="whitespace-nowrap">
                <a
                  href={s.direct_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-brand font-bold hover:underline"
                >
                  <span>{formatLegalLinkLabel(s.direct_url)}</span>
                  <ExternalLink className="w-3 h-3" aria-hidden="true" />
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </PortalTable>

      {primarySources.length > visibleSourceCount && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleSourceCount((prev) => prev + 12)}
            className="px-4 py-2 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
          >
            Xem thêm nguồn ({visibleSourceCount}/{primarySources.length})
          </button>
        </div>
      )}

      {secondarySources.length > 0 && (
        <PortalTable title={`CẤP 3: NGUỒN TỔNG HỢP ĐỐI CHIẾU THỨ CẤP (${secondarySources.length})`}>
          <thead>
            <tr>
              <th>Mã nguồn</th>
              <th>Đơn vị tổng hợp</th>
              <th>Mô tả phạm vi</th>
              <th>Ngày công bố</th>
              <th>Liên kết</th>
            </tr>
          </thead>
          <tbody>
            {secondarySources.map((s) => (
              <tr key={s.source_id}>
                <td className="font-mono font-bold text-brand-deep max-w-[140px] break-words">{s.source_id}</td>
                <td className="max-w-[160px] break-words">{s.issuing_organization}</td>
                <td className="max-w-[260px] break-words">{s.document_title} — {s.exact_evidence_supported}</td>
                <td className="font-mono whitespace-nowrap">{s.publication_date}</td>
                <td>
                  <a
                    href={s.direct_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand font-bold hover:underline"
                  >
                    <span>{formatLegalLinkLabel(s.direct_url)}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </PortalTable>
      )}
    </div>
  );
};
