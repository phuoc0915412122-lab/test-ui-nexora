import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Compass, MessageSquare, ShieldCheck } from 'lucide-react';
import { GuidanceWizard } from '../home/GuidanceWizard';
import { Reveal } from '../../ui/motion/Reveal';
import type { ViewRoute } from '../../utils/router';

interface CounselorPageProps {
  onNavigate: (route: ViewRoute, param?: string) => void;
  onSelectSchool: (schoolCode: string, campusId?: string) => void;
  onOpenAIChat: (query?: string) => void;
}

const ADMISSION_RULES_SUMMARY: Array<{ label: string; value: string; note: string }> = [
  {
    label: 'Ngưỡng sàn Đại học',
    value: '≥ 15,00 / 30đ',
    note: 'Tổng 3 môn tổ hợp trước ưu tiên (trừ diện đặc cách/miễn thi).',
  },
  {
    label: 'Số nguyện vọng',
    value: 'Tối đa 15 nguyện vọng',
    note: 'Sư phạm xét Nguyện vọng 1–5 · Công an bắt buộc Nguyện vọng 1.',
  },
  {
    label: 'Điều kiện tốt nghiệp',
    value: 'Mọi môn > 1,0 · ĐXTN ≥ 5,0',
    note: '50% điểm thi + 50% TB 3 năm THPT + ưu tiên.',
  },
  {
    label: 'Điểm cộng & học bạ',
    value: 'Cộng tối đa 3,0đ',
    note: 'Học bạ dùng TB 6 học kỳ; Toán hoặc Ngữ văn ≥ 1/3 trọng số.',
  },
];

export const CounselorPage: React.FC<CounselorPageProps> = ({
  onNavigate,
  onSelectSchool,
  onOpenAIChat,
}) => {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className="w-full">
      {/* Compact, clean masthead — brings the 5-step wizard straight into focus */}
      <section
        aria-label="Cố vấn tuyển sinh"
        className="w-full text-white border-b-[3px] border-brand no-print"
        style={{ backgroundColor: 'var(--nx-topbar-bg, #003B7A)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-7">
          <Reveal distance={10} duration={0.26}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-[0.14em] text-white/80">
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Tư vấn &amp; Chẩn đoán 2027</span>
              </div>
              <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold tracking-wide leading-tight">
                CỐ VẤN TUYỂN SINH
              </h1>
              <p className="mt-1 text-sm text-white/85">
                Holland · MBTI · Sở thích · Điểm thi / Học bạ → Đề xuất 6 trường phù hợp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowRules((prev) => !prev)}
                aria-expanded={showRules}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-[2px] border border-white/40 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Quy chế TT 06</span>
                {showRules ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => onOpenAIChat()}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[2px] bg-white text-brand-deep text-xs sm:text-sm font-bold hover:bg-[#F1F5F9] cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                <span>Cố vấn AI 1:1</span>
              </button>
            </div>
          </div>
          </Reveal>

          {showRules && (
            <div className="mt-4 pt-4 border-t border-white/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {ADMISSION_RULES_SUMMARY.map((rule) => (
                <div
                  key={rule.label}
                  className="rounded-[2px] border border-white/25 bg-white/10 px-3.5 py-2.5"
                >
                  <div className="text-[11px] font-bold uppercase tracking-wide text-white/75">
                    {rule.label}
                  </div>
                  <div className="mt-0.5 text-sm font-extrabold text-white">{rule.value}</div>
                  <p className="mt-1 text-xs leading-relaxed text-white/85">{rule.note}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Spacious 5-Step Wizard directly below masthead */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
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
