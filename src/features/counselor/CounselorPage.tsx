import React, { useMemo } from 'react';
import {
  ArrowRight,
  Building2,
  Compass,
  Layers,
  Library,
  MessageSquare,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { loadSavedStudentDossier } from '../../utils/dossierStorage';
import { GuidanceWizard } from '../home/GuidanceWizard';
import { CollapsibleSection } from '../../ui/CollapsibleSection';
import type { ViewRoute } from '../../utils/router';

interface CounselorPageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string, campusId?: string) => void;
  onOpenAIChat: (query?: string) => void;
}

const GRADE_LABEL: Record<string, string> = {
  GRADE_10: 'Lớp 10',
  GRADE_11: 'Lớp 11',
  GRADE_12: 'Lớp 12',
};

const ADMISSION_RULES: Array<{ label: string; value: string; note: string }> = [
  {
    label: 'Ngưỡng xét tuyển ĐH',
    value: 'Tối thiểu 15,00/30',
    note: 'Tổng 3 môn theo tổ hợp (hoặc Toán, Văn và 1 môn khác), chưa tính điểm ưu tiên; trừ diện đặc cách hoặc miễn thi.',
  },
  {
    label: 'Số nguyện vọng',
    value: 'Tối đa 15 NV',
    note: 'Sư phạm chỉ xét NV1–NV5; Công an bắt buộc NV1; Quân đội theo quy định riêng của Bộ Quốc phòng.',
  },
  {
    label: 'Đỗ tốt nghiệp THPT',
    value: 'Mọi môn > 1,0 · ĐXTN ≥ 5,0',
    note: 'ĐXTN = 50% điểm thi + 50% điểm trung bình 3 năm học + ưu tiên/khuyến khích; bị hủy kết quả thi là không đỗ.',
  },
  {
    label: 'Khi nào bị trượt tốt nghiệp',
    value: 'Chưa đủ điều kiện xét ĐH',
    note: 'Có môn từ 1,0 điểm trở xuống (điểm liệt) hoặc ĐXTN dưới 5,0: phải thi lại/thi bổ sung năm sau mới xét tuyển được.',
  },
  {
    label: 'Điểm cộng & học bạ',
    value: 'Cộng tối đa 3,0',
    note: 'Học bạ dùng điểm trung bình 6 học kỳ, bắt buộc có Toán hoặc Ngữ văn đóng góp tối thiểu 1/3 trọng số tổ hợp.',
  },
];

const openDossierProfile = () => {
  window.dispatchEvent(new CustomEvent('nx-open-dossier'));
};

export const CounselorPage: React.FC<CounselorPageProps> = ({
  onNavigate,
  onSelectSchool,
  onOpenAIChat,
}) => {
  const dossier = useMemo(() => loadSavedStudentDossier(), []);

  const majorCode = String(dossier?.selectedMajorCode || '').trim();
  const majorName = String(dossier?.selectedMajorName || '').trim();
  const comboCode = String(dossier?.selectedComboCode || '').trim();
  const schoolCode = String(dossier?.selectedSchoolCode || '').trim();
  const schoolName = String(dossier?.selectedSchoolName || '').trim();
  const studentName = String(dossier?.studentName || '').trim();
  const gradeLabel = GRADE_LABEL[String(dossier?.gradeLevel || '')] || 'Chưa khai báo';
  const scoreInput = String(dossier?.expectedScoreInput || '').trim();
  const dossierCode = String(dossier?.dossierCode || '').trim();
  const dossierIssuedAt = String(dossier?.dossierIssuedAt || '').trim();

  const linkCards: Array<{
    key: string;
    label: string;
    value: string;
    hint: string;
    icon: React.ComponentType<{ className?: string }>;
    onOpen: () => void;
  }> = [
    {
      key: 'major',
      label: 'Ngành gợi ý',
      value: majorName || 'Chưa chọn ngành',
      hint: majorCode ? `Mã TT 09: ${majorCode}` : 'Mở danh mục ngành',
      icon: Library,
      onOpen: () => onNavigate(majorCode ? 'nganh-detail' : 'nganh', majorCode || undefined),
    },
    {
      key: 'combo',
      label: 'Tổ hợp xét tuyển',
      value: comboCode || 'Chưa chọn tổ hợp',
      hint: comboCode ? 'Xem điểm chuẩn theo tổ hợp' : 'Mở danh mục tổ hợp',
      icon: Layers,
      onOpen: () => onNavigate(comboCode ? 'to-hop-detail' : 'to-hop', comboCode || undefined),
    },
    {
      key: 'school',
      label: 'Trường phù hợp',
      value: schoolName || 'Chưa chọn trường',
      hint: schoolCode ? `Mã trường: ${schoolCode}` : 'Mở danh bạ trường ĐH',
      icon: Building2,
      onOpen: () => (schoolCode ? onSelectSchool(schoolCode) : onNavigate('truong')),
    },
    {
      key: 'dossier',
      label: 'Hồ sơ cá nhân',
      value: studentName || 'Chưa khai báo hồ sơ',
      hint: dossierCode
        ? `${dossierCode}${dossierIssuedAt ? ` · cấp ${dossierIssuedAt}` : ''}`
        : `${gradeLabel}${scoreInput ? ` · dự kiến ${scoreInput}đ` : ''}`,
      icon: UserRound,
      onOpen: openDossierProfile,
    },
  ];

  return (
    <div className="w-full">
      {/* Counseling masthead */}
      <section
        aria-label="Cố vấn tuyển sinh"
        className="w-full text-white border-b-[3px] border-brand"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/75">
                <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tư vấn &amp; Chẩn đoán</span>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-wide leading-tight">
                CỐ VẤN TUYỂN SINH
              </h1>
              <p className="mt-2 max-w-2xl text-xs sm:text-sm leading-relaxed text-white/85">
                Hồ sơ năng lực, sở thích Holland &amp; MBTI được phân tích tại đây, rồi nối sang
                trang ngành, tổ hợp và trường tương ứng — mỗi trang vẫn giữ dữ liệu độc lập.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAIChat()}
              className="self-start lg:self-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] bg-white text-brand-deep text-xs font-bold hover:bg-[#F1F5F9] cursor-pointer shrink-0"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Mở Cố vấn AI 1:1</span>
            </button>
          </div>
        </div>
      </section>

      {/* Cross-links to the independent pages */}
      <section aria-label="Liên kết gợi ý từ hồ sơ" className="w-full bg-white border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <CollapsibleSection
            title="Liên kết gợi ý"
            summary={linkCards.map((card) => card.label).join(' · ')}
            aside={
              <span className="hidden sm:inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#64748B]">
                <ShieldCheck className="w-3 h-3 text-brand" aria-hidden="true" />
                Hồ sơ lưu cục bộ trên máy bạn
              </span>
            }
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-[1px] bg-hairline border border-hairline">
              {linkCards.map((card) => {
                const Icon = card.icon;
                return (
                  <button
                    key={card.key}
                    type="button"
                    onClick={card.onOpen}
                    className="group bg-white px-3.5 py-3 text-left hover:bg-surface-tint transition-colors cursor-pointer flex items-start gap-2.5"
                  >
                    <span className="w-8 h-8 shrink-0 flex items-center justify-center rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-bold uppercase tracking-wide text-[#64748B]">
                        {card.label}
                      </span>
                      <span className="mt-0.5 block text-xs font-bold text-[#0F172A] leading-snug line-clamp-2">
                        {card.value}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-2 text-[10.5px] text-[#64748B]">
                        <span className="truncate">{card.hint}</span>
                        <ArrowRight
                          className="w-3 h-3 shrink-0 text-brand group-hover:translate-x-0.5 transition-transform"
                          aria-hidden="true"
                        />
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </CollapsibleSection>
        </div>
      </section>

      {/* Điều kiện & quy chế tuyển sinh đã đối soát */}
      <section
        aria-label="Quy chế và điều kiện tuyển sinh đã đối soát"
        className="w-full bg-[#F8FAFC] border-b border-hairline"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 sm:py-4">
          <CollapsibleSection
            title={
              <>
                Điều kiện tuyển sinh
                <span className="hidden sm:inline"> đã đối soát · Thông tư 06/2026/TT-BGDĐT</span>
              </>
            }
            summary={ADMISSION_RULES.map((rule) => rule.value).join(' · ')}
          >
            <p className="text-[10.5px] text-[#64748B]">
              Nguồn: Quy chế tuyển sinh 2026 &amp; Công văn 1257/BGDĐT-QLCL
            </p>
            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-[1px] bg-hairline border border-hairline">
              {ADMISSION_RULES.map((rule) => (
                <div key={rule.label} className="bg-white px-3 py-2.5">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-[#64748B]">
                    {rule.label}
                  </div>
                  <div className="mt-0.5 text-[12px] font-extrabold text-brand-deep leading-snug">
                    {rule.value}
                  </div>
                  <p className="mt-1 text-[10.5px] leading-relaxed text-[#475569]">{rule.note}</p>
                </div>
              ))}
            </div>
          </CollapsibleSection>
        </div>
      </section>

      {/* Wizard: dossier → major → combination → schools → 360 report */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        <GuidanceWizard
          onSelectSchool={onSelectSchool}
          onNavigateToCombos={() => onNavigate('to-hop')}
          onNavigateToPathways={() => onNavigate('thi-truong')}
          onOpenAIChat={onOpenAIChat}
        />
      </div>
    </div>
  );
};
