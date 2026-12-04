import React, { useState } from 'react';
import { Clock, ExternalLink, GraduationCap, ShieldCheck, TrendingUp, Wallet } from 'lucide-react';
import { ALTERNATIVE_PATHS_DATA, LABOR_MARKET_SIGNALS } from '../../data/mockData';
import { SectionHeader } from '../../ui/SectionHeader';
import { ExpandableText } from '../../ui/ExpandableText';

interface LaborPathwaysPageProps {
  onOpenAIConsult: (query: string) => void;
}

export const LaborPathwaysPage: React.FC<LaborPathwaysPageProps> = ({ onOpenAIConsult }) => {
  const [experienceYears, setExperienceYears] = useState(2);
  const [selectedPathId, setSelectedPathId] = useState<string>(ALTERNATIVE_PATHS_DATA[0].id);

  const estimatedSalary = Math.round(14.5 + experienceYears * 5.8);
  const salaryRange = `${estimatedSalary} – ${Math.round(estimatedSalary * 1.45)} triệu/tháng`;
  const activePath =
    ALTERNATIVE_PATHS_DATA.find((p) => p.id === selectedPathId) || ALTERNATIVE_PATHS_DATA[0];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-8 text-xs text-[#0F172A]">
      {/* Part 1: Labor Market Observatory */}
      <section className="space-y-4">
        <SectionHeader
          as="h1"
          title="ĐÀI QUAN SÁT THỊ TRƯỜNG LAO ĐỘNG & LỘ TRÌNH PHÂN LUỒNG (ĐỀ ÁN 522)"
          subtitle="Số liệu thống kê chính thức Cục Thống kê Việt Nam (GSO Quý II/2026) và lộ trình thay thế Cao đẳng Thực hành – Liên thông ĐH."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 rounded-lg border border-[#D8DDE2] bg-white space-y-1">
            <div className="text-[11px] font-bold text-[#475569] uppercase">
              Thất nghiệp độ tuổi lao động (GSO Q2/2026)
            </div>
            <div className="text-2xl font-extrabold font-mono text-[#004A99] tabular-nums">2,23%</div>
            <p className="text-[#475569]">Mức thấp ổn định trong nhóm lao động phổ thông toàn quốc.</p>
          </div>
          <div className="p-4 rounded-lg border border-[#FCD34D] bg-[#FEF3C7] space-y-1 text-[#92400E]">
            <div className="text-[11px] font-bold uppercase">Thất nghiệp thanh niên 15–24 tuổi</div>
            <div className="text-2xl font-extrabold font-mono tabular-nums">8,67%</div>
            <p>Gấp gần 4 lần tỷ lệ chung do lệch kỹ năng thực hành với nhu cầu doanh nghiệp.</p>
          </div>
          <div className="p-4 rounded-lg border border-[#D8DDE2] bg-white space-y-1">
            <div className="text-[11px] font-bold text-[#475569] uppercase">Thanh niên nhóm NEET</div>
            <div className="text-2xl font-extrabold font-mono text-[#004A99] tabular-nums">1,4 triệu</div>
            <p className="text-[#475569]">Khẳng định vai trò của phân luồng hướng nghiệp sớm.</p>
          </div>
        </div>

        {/* Interactive Salary Trajectory Simulator */}
        <div className="rounded-lg border border-[#93C5FD] bg-[#EFF6FF] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-extrabold text-sm text-[#004A99] flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <span>Mô phỏng quỹ đạo thu nhập theo năm kinh nghiệm (2026–2030)</span>
            </div>
            <span className="px-3 py-1 rounded bg-[#004A99] text-white font-mono font-bold tabular-nums">
              {experienceYears} năm kinh nghiệm: {salaryRange}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            step={1}
            value={experienceYears}
            aria-label="Số năm kinh nghiệm"
            onChange={(e) => setExperienceYears(Number(e.target.value))}
            className="w-full accent-[#0B66B2]"
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {LABOR_MARKET_SIGNALS.map((sig) => (
              <div key={sig.region} className="p-3 rounded bg-white border border-[#D8DDE2] space-y-1">
                <div className="font-bold text-[#004A99]">{sig.region}</div>
                <div className="font-semibold">{sig.sector} (+{sig.growthRatePct}%/năm)</div>
                <p className="text-[11px] text-[#475569] leading-relaxed">{sig.threeYearHorizonOutlook}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Part 2: Alternative Pathways (Đề án 522/QĐ-TTg) */}
      <section className="space-y-4">
        <SectionHeader
          title="LỘ TRÌNH THAY THẾ & PHÂN LUỒNG ĐỀ ÁN 522/QĐ-TTG"
          subtitle="Giải pháp học nghề, Cao đẳng thực hành 70% xưởng máy, miễn/giảm học phí NĐ 238/2025 và quyền liên thông lên Đại học."
        />

        <div className="rounded-lg border border-[#93C5FD] bg-[#EFF6FF] p-4 space-y-2">
          <div className="font-bold text-[#004A99] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>Tóm tắt Quyết định 522/QĐ-TTg của Thủ tướng Chính phủ</span>
          </div>
          <ExpandableText
            text="Theo Quyết định 522/QĐ-TTg về Giáo dục hướng nghiệp và phân luồng học sinh phổ thông, học sinh THPT được định hướng vào Giáo dục nghề nghiệp (Trung cấp, Cao đẳng thực hành 70%) với chính sách miễn/giảm học phí theo Nghị định 238/2025/NĐ-CP và quyền liên thông liên cấp lên Đại học chính quy ngay khi tốt nghiệp."
            maxLines={2}
            charThreshold={140}
            className="text-[#334155] leading-relaxed"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-2.5">
            {ALTERNATIVE_PATHS_DATA.map((p) => {
              const active = p.id === selectedPathId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPathId(p.id)}
                  className={`w-full p-4 rounded-lg border text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#0B66B2] text-white border-[#0B66B2]'
                      : 'bg-white text-[#0F172A] border-[#D8DDE2] hover:bg-[#EFF6FF]'
                  }`}
                >
                  <div className={`text-[11px] font-bold uppercase ${active ? 'text-[#D8EBFC]' : 'text-[#004A99]'}`}>
                    {p.pathType} · {p.durationMonths} tháng
                  </div>
                  <div className="font-bold text-sm mt-0.5">{p.targetGoal}</div>
                  <div className={`text-[11px] mt-1 ${active ? 'text-white/90' : 'text-[#475569]'}`}>
                    Học phí dự kiến: ~{p.estimatedCostMln} triệu VND
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 rounded-lg border border-[#B8C4D0] bg-white p-5 space-y-4">
            <div className="border-b border-[#D8DDE2] pb-3">
              <div className="text-[11px] font-bold uppercase text-[#0B66B2]">{activePath.pathType}</div>
              <h3 className="text-lg font-extrabold text-[#004A99] mt-0.5">{activePath.targetGoal}</h3>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded bg-[#F8FAFC] border border-[#D8DDE2] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0B66B2]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#475569]">Thời lượng khóa</div>
                  <div className="font-mono font-extrabold text-sm">{activePath.durationMonths} tháng</div>
                </div>
              </div>
              <div className="p-3 rounded bg-[#F8FAFC] border border-[#D8DDE2] flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#15803D]" aria-hidden="true" />
                <div>
                  <div className="text-[11px] text-[#475569]">Chi phí toàn khóa</div>
                  <div className="font-mono font-extrabold text-sm">~{activePath.estimatedCostMln} triệu</div>
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <div className="font-bold text-[#004A99]">Lợi thế thực hành ban đầu:</div>
              <p className="text-[#334155] leading-relaxed">{activePath.startingAdvantage}</p>
            </div>

            <div className="p-3 rounded bg-[#DCFCE7] border border-[#86EFAC] text-[#166534] space-y-1">
              <div className="font-bold">Cơ hội học tiếp Liên thông Đại học:</div>
              <p>{activePath.transferabilityIndex}</p>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-[#0F172A]">Cơ sở đào tạo tiêu biểu:</div>
              <div className="flex flex-wrap gap-1.5">
                {activePath.keyProgramsInVN.map((k) => (
                  <span key={k} className="px-2.5 py-1 rounded bg-[#EFF6FF] border border-[#93C5FD] text-[#004A99] font-semibold">
                    {k}
                  </span>
                ))}
              </div>
              {activePath.programLinks && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {activePath.programLinks.map((lk) => (
                    <a
                      key={lk.url}
                      href={lk.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0B66B2] text-white font-bold text-[11px]"
                    >
                      <span>{lk.name}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenAIConsult(
                  `Tư vấn lộ trình thay thế: ${activePath.targetGoal} qua hình thức ${activePath.pathType}`
                )
              }
              className="w-full py-2.5 rounded-md bg-[#004A99] hover:bg-[#0B66B2] text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4" aria-hidden="true" />
              <span>Nhờ Cố vấn AI lập lộ trình liên thông chi tiết</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
