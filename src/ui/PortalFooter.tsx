import React, { useState } from 'react';
import { Check, Copy, GraduationCap, ShieldCheck } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import {
  ACTIVE_CAMPUS_COUNT,
  ACTIVE_PRIMARY_INSTITUTION_COUNT,
} from '../utils/campusDirectoryEntries';
import { ACTIVE_SEASON_YEAR, SYSTEM_LAST_UPDATED } from '../config/systemVersion';
import type { ViewRoute } from '../utils/router';

interface PortalFooterProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onOpenAIChat: (query?: string) => void;
  onOpenDataModal: () => void;
}

export const PortalFooter: React.FC<PortalFooterProps> = ({
  onNavigate,
  onOpenAIChat,
  onOpenDataModal,
}) => {
  const { activeSwatches, footerBgColor } = useTheme();
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [showSwatches, setShowSwatches] = useState(false);
  const activeMapCampusCount = ACTIVE_CAMPUS_COUNT;

  const handleCopyHex = async (hex: string) => {
    try {
      await navigator.clipboard?.writeText(hex);
    } catch {
      // ignore clipboard errors
    }
    setCopiedHex(hex);
    window.setTimeout(() => setCopiedHex(null), 1500);
  };

  return (
    <footer
      className="w-full text-white border-t-[3px] mt-10 no-print"
      style={{
        backgroundColor: 'var(--nx-footer-bg, #003B7A)',
        borderTopColor: 'var(--nx-accent, #0B66B2)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {/* 4-Column Institutional Footer Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs">
          {/* Column 1: Portal Info & Legal Basis */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-[2px] bg-white flex items-center justify-center shrink-0"
                style={{ color: footerBgColor }}
              >
                <GraduationCap className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="font-extrabold text-sm tracking-wide">NEXORA VIỆT NAM</div>
                <div className="text-[11px] text-white/80">Cổng Tra Cứu Tuyển Sinh Đại Học</div>
              </div>
            </div>
            <p className="text-white/85 leading-relaxed">
              Chuẩn hóa theo Thông tư 06/2026/TT-BGDĐT, Thông tư 74/2026/TT-BGDĐT, Nghị quyết 202/2025/QH15 (34 tỉnh/thành) và Nghị định 238/2025/NĐ-CP.
            </p>
          </div>

          {/* Column 2: Admissions & Guidance */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white border-b border-white/25 pb-1.5">
              Tuyển Sinh &amp; Cố Vấn
            </h3>
            <ul className="space-y-1.5 text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('co-van')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Cố vấn tuyển sinh &amp; Chẩn đoán 5 bước
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('tinh-diem')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Máy tính điểm tuyển sinh &amp; 7 ngoại ngữ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('lich-thi')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Lịch tuyển sinh {ACTIVE_SEASON_YEAR} &amp; 14 kỳ thi riêng
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenAIChat()}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Trợ lý AI Copilot (Khóa sàn TT 06)
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Lookup & Tools */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white border-b border-white/25 pb-1.5">
              Tra Cứu &amp; Công Cụ
            </h3>
            <ul className="space-y-1.5 text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('to-hop')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Danh mục {VERIFIED_COMBINATIONS_219.length} Tổ hợp môn xét tuyển
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('truong')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Danh bạ {ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường &amp; {activeMapCampusCount} Cơ sở đào tạo
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('ban-do')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Bản đồ {activeMapCampusCount} cơ sở tại 34 tỉnh/thành
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('diem-chuan')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Điểm chuẩn &amp; Học phí NĐ 238 / NĐ 116
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('thi-truong')}
                  className="hover:text-white hover:underline cursor-pointer text-left"
                >
                  Xu hướng Lao động &amp; Phân luồng
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Data Scale & Governance */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-white border-b border-white/25 pb-1.5">
              Quy Mô &amp; Minh Bạch
            </h3>
            <ul className="space-y-1.5 text-white/85 tabular-nums">
              <li>• {ACTIVE_PRIMARY_INSTITUTION_COUNT} Trường &amp; Học viện · {activeMapCampusCount} Cơ sở đào tạo</li>
              <li>
                • {VERIFIED_COMBINATIONS_219.length} Tổ hợp môn ·{' '}
                {AUDITED_MAJOR_METHOD_SCORING_DB.length.toLocaleString('vi-VN')} Chương trình xét tuyển
              </li>
              <li>• 34 Tỉnh/Thành (NQ 202/2025/QH15)</li>
              <li>• Mùa tuyển sinh {ACTIVE_SEASON_YEAR} · Cập nhật {SYSTEM_LAST_UPDATED}</li>
            </ul>
            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onOpenDataModal}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] bg-white hover:bg-[#F8FAFC] font-bold text-[11px] cursor-pointer"
                style={{ color: footerBgColor }}
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Quy chuẩn dữ liệu</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('nguon-du-lieu')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[2px] border border-white/35 text-white hover:bg-white/10 font-semibold text-[11px] cursor-pointer"
              >
                <span>Nguồn pháp lý</span>
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic Active Color Swatch Bar (Compact Toggle + Click-to-Copy HEX) */}
        <div className="mt-7 pt-5 border-t border-white/20 flex flex-col md:flex-row md:items-center justify-between gap-3 text-[11px]">
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowSwatches((prev) => !prev)}
              aria-expanded={showSwatches}
              className="inline-flex items-center gap-2 text-white/95 hover:text-white cursor-pointer"
            >
              <span className="font-bold text-white">Bảng màu đang sử dụng:</span>
              <span className="inline-flex items-center gap-1" aria-hidden="true">
                {activeSwatches.slice(0, 4).map((sw) => (
                  <span
                    key={sw.role}
                    className="w-3 h-3 rounded-full border-2 border-white/80"
                    style={{ backgroundColor: sw.hex }}
                  />
                ))}
              </span>
              <span className="text-[10.5px] font-semibold underline text-white/80">
                {showSwatches ? 'Thu gọn' : 'Xem mã màu'}
              </span>
            </button>
            {showSwatches && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {activeSwatches.map((sw) => {
                  const isCopied = copiedHex === sw.hex;
                  return (
                    <button
                      key={sw.role}
                      type="button"
                      onClick={() => handleCopyHex(sw.hex)}
                      title={`Sao chép mã màu ${sw.name}: ${sw.hex}`}
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-[2px] bg-black/25 border border-white/25 hover:border-white text-white cursor-pointer transition-colors"
                    >
                      <span
                        className="w-3 h-3 rounded-[1px] border-2 border-white/80 shrink-0"
                        style={{ backgroundColor: sw.hex }}
                        aria-hidden="true"
                      />
                      <span className="text-white/85">{sw.name}</span>
                      <span className="font-mono font-bold text-white">{sw.hex}</span>
                      {isCopied ? (
                        <span className="inline-flex items-center gap-0.5 text-[#86EFAC] font-bold">
                          <Check className="w-3 h-3" aria-hidden="true" />
                          <span>Đã chép</span>
                        </span>
                      ) : (
                        <Copy className="w-3 h-3 text-white/70" aria-hidden="true" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <div className="text-white/85 shrink-0">
            © {ACTIVE_SEASON_YEAR} NEXORA · Cổng Thông Tin Tuyển Sinh Đại Học Việt Nam
          </div>
        </div>
      </div>
    </footer>
  );
};
