import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldCheck, Database, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

interface DataIntegrityModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DataIntegrityModal: React.FC<DataIntegrityModalProps> = ({ isOpen, onClose }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const dataSources = [
    {
      domain: 'Quy chế tuyển sinh & Danh mục ngành',
      source: 'Bộ Giáo dục & Đào tạo (Thông tư 06/2026/TT-BGDĐT ban hành 15/02/2026 & Thông tư 74/2026/TT-BGDĐT)',
      status: 'Đã xác minh 100%',
      type: 'Văn bản quy phạm pháp luật'
    },
    {
      domain: 'Điểm chuẩn & Học phí các trường',
      source: 'Đề án tuyển sinh chính thức công bố của từng trường ĐH & CĐ năm 2024–2027 · NĐ 238/2025 & NĐ 60/2025/NĐ-CP',
      status: 'Đã xác minh theo đề án',
      type: 'Thông báo chính thức từ cơ sở đào tạo'
    },
    {
      domain: 'Tỷ lệ thất nghiệp & Lao động thanh niên',
      source: 'Cục Thống kê (GSO) — Thông cáo Báo chí Tình hình Lao động Việc làm Quý II/2026',
      status: 'Đã xác minh',
      type: 'Thống kê nhà nước'
    },
    {
      domain: 'Dải lương & Tín hiệu kỹ năng',
      source: 'Khảo sát Navigos/VietnamWorks, Báo cáo IT TopDev 2026, Hiệp hội Bán dẫn TP.HCM (HSIA), Hiệp hội Logistics VLA',
      status: 'Tín hiệu có nguồn phương pháp',
      type: 'Khảo sát thị trường độc lập'
    },
  ];

  const modalNode = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="data-integrity-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-black/70"
          onClick={onClose}
        >
          <motion.div
            key="data-integrity-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="data-integrity-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-3xl max-h-[85dvh] overflow-y-auto rounded-3xl p-6 sm:p-8 shadow-2xl relative border ${
              isLight
                ? 'bg-[#FFFEFB] border-[#8C7A64] text-[#1F1A15]'
                : 'bg-[#0E1118] border-[#2A303E] text-[#F2EFE9]'
            }`}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cửa sổ nguyên tắc dữ liệu"
              className={`absolute top-5 right-5 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isLight
                  ? 'bg-[#EFE7D8] hover:bg-[#E2D5BE] text-[#2B2118]'
                  : 'bg-white/5 hover:bg-white/15 text-[#9BA3B4] hover:text-white'
              }`}
            >
              <X className="w-5 h-5" />
            </button>

            <div className={`flex items-center gap-2 text-xs font-tabular uppercase mb-2 pr-12 ${isLight ? 'text-[#15803D]' : 'text-[#6EE7B7]'}`}>
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>Phần VIII · Nguyên Tắc Dữ Liệu & Thẩm Quyền Kiểm Chứng</span>
            </div>

            <h3 id="data-integrity-modal-title" className={`font-serif-luxury text-2xl sm:text-3xl font-bold ${isLight ? 'text-[#1F1A15]' : 'text-[#F2EFE9]'}`}>
              Dữ Liệu Tốt Quan Trọng Hơn Giao Diện Đẹp
            </h3>

            <p className={`mt-2 text-xs sm:text-sm leading-relaxed ${isLight ? 'text-[#4A3D31]' : 'text-[#9BA3B4]'}`}>
              NEXORA tuân thủ cam kết minh bạch tuyệt đối: Không đưa ra số liệu lương hoặc điểm số không có nguồn xác minh. Mỗi bản ghi trên nền tảng đều đi kèm dấu thời gian và phân loại trạng thái tin cậy.
            </p>

            {/* 4 Confidence Tiers — WCAG AA >= 4.5:1 on both Light & Dark */}
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#EDF6EF] border-[#15803D]/50 text-[#14532D]' : 'bg-[#0E241B] border-[#34D399]/35 text-[#6EE7B7]'}`}>
                <strong className="block text-[11px] mb-0.5">1. Đã xác minh</strong>
                <span className={`text-[11px] ${isLight ? 'text-[#166534]' : 'text-[#A7F3D0]'}`}>Văn bản chính thức của Bộ GDĐT &amp; Trường.</span>
              </div>
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#EBF4FA] border-[#0369A1]/50 text-[#0C4A6E]' : 'bg-[#122030] border-[#60A5FA]/35 text-[#93C5FD]'}`}>
                <strong className="block text-[11px] mb-0.5">2. Có nguồn hạn chế</strong>
                <span className={`text-[11px] ${isLight ? 'text-[#075985]' : 'text-[#BFDBFE]'}`}>Khảo sát hiệp hội, có phương pháp rõ.</span>
              </div>
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FBF1DF] border-[#92400E]/50 text-[#78350F]' : 'bg-[#241B0E] border-[#FBBF24]/35 text-[#FDE68A]'}`}>
                <strong className="block text-[11px] mb-0.5">3. Dự báo (Forecast)</strong>
                <span className={`text-[11px] ${isLight ? 'text-[#92400E]' : 'text-[#FEF3C7]'}`}>Kịch bản 3-5 năm, có bất định công khai.</span>
              </div>
              <div className={`p-3 rounded-xl border ${isLight ? 'bg-[#FBECEF] border-[#9F1239]/50 text-[#881337]' : 'bg-[#261217] border-[#FB7185]/35 text-[#FDA4AF]'}`}>
                <strong className="block text-[11px] mb-0.5">4. Chưa xác minh</strong>
                <span className={`text-[11px] ${isLight ? 'text-[#9F1239]' : 'text-[#FECDD3]'}`}>Không dùng làm căn cứ quyết định lớn.</span>
              </div>
            </div>

            {/* Sources table */}
            <div className="mt-6 space-y-3">
              <h4 className={`text-xs font-semibold uppercase tracking-wider ${isLight ? 'text-[#1F1A15]' : 'text-[#F2EFE9]'}`}>
                Các Nguồn Dữ Liệu Nền Tảng Đang Sử Dụng
              </h4>
              <div className="space-y-2">
                {dataSources.map((s, i) => (
                  <div key={i} className={`p-3.5 rounded-xl border text-xs ${isLight ? 'bg-[#F7F2E8] border-[#CBB69A]' : 'bg-[#141923] border-[#2A303E]'}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <span className={`font-semibold ${isLight ? 'text-[#1F1A15]' : 'text-[#F2EFE9]'}`}>{s.domain}</span>
                      <span className={`text-[11px] font-tabular px-2 py-0.5 rounded border font-semibold ${
                        isLight
                          ? 'text-[#14532D] bg-[#EDF6EF] border-[#15803D]/40'
                          : 'text-[#6EE7B7] bg-[#0E241B] border-[#34D399]/30'
                      }`}>
                        {s.status}
                      </span>
                    </div>
                    <p className={isLight ? 'text-[#3E2F23]' : 'text-[#CBD5E1]'}>{s.source}</p>
                    <span className={`text-[11px] block mt-1 italic ${isLight ? 'text-[#5C4F42]' : 'text-[#94A3B8]'}`}>Loại nguồn: {s.type}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Data Schema */}
            <div className={`mt-6 p-4 rounded-xl border ${isLight ? 'bg-[#F4EDE0] border-[#B8A68E]' : 'bg-[#090C12] border-[#262630]'}`}>
              <h5 className={`text-[11px] font-tabular mb-2 flex items-center gap-1.5 font-bold ${isLight ? 'text-[#7A4315]' : 'text-[#FBBF24]'}`}>
                <Database className="w-3.5 h-3.5" />
                <span>CẤU TRÚC BẢN GHI DỮ LIỆU ĐƯỢC CHUẨN HÓA (DATA SCHEMA):</span>
              </h5>
              <code className={`text-[11px] font-tabular block leading-relaxed break-all ${isLight ? 'text-[#3E2F23]' : 'text-[#CBD5E1]'}`}>
                data_id · entity_id · field_name · value · unit · geographic_scope · time_period · published_at · verified_at · source_url · source_type · methodology · confidence_status
              </code>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className={`min-h-[44px] px-6 py-2.5 rounded-xl font-bold text-xs cursor-pointer transition-colors ${
                  isLight
                    ? 'bg-[#1E3A5F] text-white hover:bg-[#162C49]'
                    : 'bg-[#2563EB] text-white hover:bg-[#3B82F6]'
                }`}
              >
                Đã Hiểu Nguyên Tắc
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
};
