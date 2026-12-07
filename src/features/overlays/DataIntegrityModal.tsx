import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Database, ShieldCheck, X } from 'lucide-react';

interface DataIntegrityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataIntegrityModal: React.FC<DataIntegrityModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const dataSources = [
    {
      domain: 'Quy chế tuyển sinh & Danh mục ngành',
      source:
        'Bộ Giáo dục & Đào tạo (Thông tư 06/2026/TT-BGDĐT ban hành 15/02/2026 & Thông tư 74/2026/TT-BGDĐT)',
      status: 'Đã xác minh 100%',
      type: 'Văn bản quy phạm pháp luật',
    },
    {
      domain: 'Điểm chuẩn & Học phí các trường',
      source:
        'Đề án tuyển sinh chính thức công bố của từng trường Đại học & Cao đẳng năm 2024–2027 · NĐ 238/2025 & NĐ 60/2025/NĐ-CP',
      status: 'Đã xác minh theo đề án',
      type: 'Thông báo chính thức từ cơ sở đào tạo',
    },
    {
      domain: 'Tỷ lệ thất nghiệp & Lao động thanh niên',
      source: 'Cục Thống kê (GSO) — Thông cáo Báo chí Tình hình Lao động Việc làm Quý II/2026',
      status: 'Đã xác minh',
      type: 'Thống kê nhà nước',
    },
    {
      domain: 'Dải lương & Tín hiệu kỹ năng',
      source:
        'Khảo sát Navigos/VietnamWorks, Báo cáo IT TopDev 2026, Hiệp hội Bán dẫn TP.HCM (HSIA), Hiệp hội Logistics VLA',
      status: 'Tín hiệu có nguồn phương pháp',
      type: 'Khảo sát thị trường độc lập',
    },
  ];

  const modalNode = (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#002855]/70"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="data-integrity-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88dvh] overflow-y-auto rounded-[2px] bg-white border border-[#B8C4D0] text-[#0F172A]"
      >
        <div
          className="px-5 py-4 text-white flex items-start justify-between gap-4"
          style={{ backgroundColor: 'var(--nx-accent-deep, #004A99)' }}
        >
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/85 mb-1">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Nguyên tắc Dữ liệu &amp; Thẩm quyền Kiểm chứng</span>
            </div>
            <h3 id="data-integrity-modal-title" className="text-lg sm:text-xl font-extrabold">
              Dữ Liệu Chính Thống &amp; Minh Bạch Nguồn Gốc
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ nguyên tắc dữ liệu"
            className="min-w-[40px] min-h-[40px] rounded-[2px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 text-xs">
          <p className="text-[#334155] leading-relaxed text-xs sm:text-sm">
            NEXORA tuân thủ cam kết minh bạch tuyệt đối: mọi bản ghi điểm chuẩn, học phí, địa giới 34 tỉnh/thành (Nghị quyết 202/2025/QH15) và quy chế tuyển sinh (Thông tư 06/2026/TT-BGDĐT) đều gắn nguồn xác minh và dấu thời gian kiểm định.
          </p>

          {/* 4 Confidence Tiers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-[2px] border bg-[#DCFCE7] border-[#86EFAC] text-[#166534]">
              <strong className="block text-xs mb-0.5">1. Đã xác minh</strong>
              <span className="text-[11px]">Văn bản chính thức của Bộ GD&amp;ĐT &amp; Đề án trường.</span>
            </div>
            <div className="p-3 rounded-[2px] border bg-surface-tint border-brand-tint text-brand-deep">
              <strong className="block text-xs mb-0.5">2. Có nguồn hạn chế</strong>
              <span className="text-[11px]">Khảo sát hiệp hội nghề nghiệp có phương pháp rõ.</span>
            </div>
            <div className="p-3 rounded-[2px] border bg-[#FEF3C7] border-[#FCD34D] text-[#92400E]">
              <strong className="block text-xs mb-0.5">3. Dự báo (Forecast)</strong>
              <span className="text-[11px]">Kịch bản 3–5 năm, công khai khoảng bất định.</span>
            </div>
            <div className="p-3 rounded-[2px] border bg-[#FEE2E2] border-[#FCA5A5] text-[#991B1B]">
              <strong className="block text-xs mb-0.5">4. Chưa xác minh</strong>
              <span className="text-[11px]">Không dùng làm căn cứ quyết định nguyện vọng.</span>
            </div>
          </div>

          <div className="space-y-2.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-brand-deep">
              Các nguồn dữ liệu nền tảng đang sử dụng
            </h4>
            <div className="border border-hairline rounded-[2px] bg-[#F8FAFC] divide-y divide-hairline">
              {dataSources.map((s) => (
                <div key={s.domain} className="p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-[#0F172A]">{s.domain}</span>
                    <span className="px-2 py-0.5 rounded-[2px] bg-[#DCFCE7] border border-[#86EFAC] text-[#166534] font-semibold text-[11px]">
                      {s.status}
                    </span>
                  </div>
                  <p className="text-[#334155]">{s.source}</p>
                  <span className="text-[11px] text-[#475569] block mt-1">Loại nguồn: {s.type}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3.5 rounded-[2px] border border-brand-tint bg-surface-tint">
            <div className="text-[11px] font-bold text-brand-deep mb-1.5 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5" aria-hidden="true" />
              <span>CẤU TRÚC BẢN GHI DỮ LIỆU CHUẨN HÓA (DATA SCHEMA):</span>
            </div>
            <code className="text-[11px] font-mono text-[#0F172A] block leading-relaxed break-words">
              data_id · entity_id · field_name · value · unit · geographic_scope · time_period · published_at · verified_at · source_url · source_type · methodology · confidence_status
            </code>
          </div>

          <div className="flex justify-end pt-2 border-t border-[#D8DDE2]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-[2px] bg-brand text-xs font-bold text-white cursor-pointer"
            >
              Đã hiểu nguyên tắc
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
