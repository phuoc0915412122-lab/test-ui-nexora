import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Briefcase,
  Compass,
  GitBranch,
  MapPin,
  Search,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import {
  REGIONAL_LABOR_HIGHLIGHTS,
  SUBJECT_TO_CAREER_BRIDGES
} from '../data/scientificGuidanceEnhancements';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { removeVietnameseTones } from '../services/unifiedSearchEngine';
import { AlternativePathsPlanner } from './AlternativePathsPlanner';
import { LaborMarketObservatory } from './LaborMarketObservatory';

interface LaborAndPathwaysHubViewProps {
  onSelectMajor: (majorQuery: string) => void;
  onSelectCombo: (comboCode: string) => void;
  onOpenAIChat: (query: string) => void;
}

const MAJOR_SECTOR_DIRECTORY = [
  'Công nghệ thông tin',
  'Trí tuệ nhân tạo',
  'Kỹ thuật điện',
  'Kỹ thuật ô tô',
  'Y khoa',
  'Dược học',
  'Sư phạm Toán học',
  'Luật kinh tế',
  'Kế toán',
  'Logistics và Quản lý chuỗi cung ứng',
  'Marketing',
  'Ngôn ngữ Anh'
];

export const LaborAndPathwaysHubView: React.FC<LaborAndPathwaysHubViewProps> = ({
  onSelectMajor,
  onSelectCombo,
  onOpenAIChat
}) => {
  const [hubTab, setHubTab] = useState<'subjects' | 'labor' | 'pathways'>('subjects');
  const [selectedSubjectIdx, setSelectedSubjectIdx] = useState<number>(0);
  const [sectorSearchQuery, setSectorSearchQuery] = useState('');
  const [visibleProspectsLimit, setVisibleProspectsLimit] = useState(6);
  const [expandedProspectKeys, setExpandedProspectKeys] = useState<Record<string, boolean>>({});

  const activeSubject = SUBJECT_TO_CAREER_BRIDGES[selectedSubjectIdx] || SUBJECT_TO_CAREER_BRIDGES[0];

  const sectorProspectRows = useMemo(() => {
    const q = removeVietnameseTones(sectorSearchQuery.trim());
    return MAJOR_SECTOR_DIRECTORY.map((name) => ({
      majorName: name,
      detail: resolveAuditedCareerProspects(name, '')
    })).filter(({ majorName, detail }) => {
      if (!q) return true;
      return (
        removeVietnameseTones(majorName).includes(q) ||
        removeVietnameseTones(detail.sectorTitle).includes(q) ||
        detail.directlyRelatedJobs.some((j) => removeVietnameseTones(j).includes(q)) ||
        detail.employers.some((e) => removeVietnameseTones(e).includes(q))
      );
    });
  }, [sectorSearchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 font-sans">
      {/* Header */}
      <div className="border-b border-[#262630] pb-5 space-y-2">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-cyan-300">
          <span className="px-2 py-0.5 rounded bg-cyan-950/70 border border-cyan-500/40 font-bold">
            TRỤ CỘT XÃ HỘI &amp; PHÂN LUỒNG GDPT 2018
          </span>
          <span className="text-slate-400">Từ Môn học THPT → Nghề cụ thể · Thị trường Lao động · Cao đẳng &amp; Liên thông</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Cầu Nối Môn Học, Thị Trường Lao Động &amp; Phân Luồng Sau THPT
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
          Giải đáp câu hỏi quan trọng nhất của học sinh THPT &amp; phụ huynh: Học tốt môn nào làm nghề gì ngoài đời, nhu cầu tuyển dụng &amp; mức lương thực tế ra sao, và hướng đi Cao đẳng thực hành / học nghề doanh nghiệp khi muốn tối ưu chi phí hoặc tăng tốc ra nghề.
        </p>
      </div>

      {/* 3 Sub-Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 p-1.5 bg-[#121316] border border-[#262630] rounded-2xl">
        {[
          {
            id: 'subjects' as const,
            label: '1. Từ Môn Học → Ngành Nghề',
            desc: '11 môn THPT & Nhu cầu 6 vùng kinh tế',
            icon: BookOpen
          },
          {
            id: 'labor' as const,
            label: '2. Thị Trường Lao Động & Lương',
            desc: 'Số liệu việc làm, vị trí & nhà tuyển dụng',
            icon: TrendingUp
          },
          {
            id: 'pathways' as const,
            label: '3. Phân Luồng Cao Đẳng & Học Nghề',
            desc: 'Đề án 522, Cao đẳng thực hành & Liên thông',
            icon: GitBranch
          }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = hubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setHubTab(tab.id)}
              className={`relative p-3 rounded-xl border text-left transition-colors cursor-pointer flex items-start gap-2.5 overflow-hidden ${
                active
                  ? 'bg-[#2563EB] border-blue-400 text-white shadow-md'
                  : 'bg-[#171923] border-transparent hover:border-[#2e3244] text-slate-300 hover:text-white'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="labor-hub-tab-bg"
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                  className="absolute inset-0 bg-[#2563EB] -z-10 rounded-xl"
                />
              )}
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${active ? 'text-amber-200' : 'text-blue-400'}`} />
              <div>
                <div className="text-xs sm:text-sm font-bold">{tab.label}</div>
                <div className={`text-[11px] ${active ? 'text-blue-100' : 'text-slate-400'}`}>{tab.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* TAB 1: CẦU NỐI 11 MÔN HỌC + VÙNG KINH TẾ */}
      {hubTab === 'subjects' && (
        <div className="space-y-6">
          <div className="p-5 bg-[#111521] border border-[#262a3a] rounded-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#C6F135]" />
                <span>Bạn Học Tốt / Yêu Thích Môn Nào Ở Trường THPT?</span>
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                Chọn 1 môn học để xem ứng dụng thực tế thành nghề nghiệp
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {SUBJECT_TO_CAREER_BRIDGES.map((item, idx) => {
                const active = idx === selectedSubjectIdx;
                return (
                  <button
                    key={item.subject}
                    type="button"
                    onClick={() => setSelectedSubjectIdx(idx)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      active
                        ? 'bg-[#2563EB] border-blue-400 text-white shadow'
                        : 'bg-[#171b29] border-[#282e42] text-slate-200 hover:border-blue-500/50'
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.subject}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-xl bg-[#0B0F18] border border-blue-500/30 grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{activeSubject.icon}</span>
                  <h3 className="text-lg font-bold text-white">Môn {activeSubject.subject} trong cuộc sống nghề nghiệp</h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  <strong className="text-cyan-300">Kiến thức trên lớp:</strong> {activeSubject.classroomTopics}
                </p>
                <div className="space-y-1.5">
                  <div className="text-xs font-bold text-emerald-300">Vị trí nghề nghiệp ứng dụng trực tiếp:</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeSubject.realWorldJobs.map((job) => (
                      <div key={job} className="p-2.5 rounded-lg bg-[#121827] border border-slate-800 text-xs text-white flex items-center gap-2">
                        <Briefcase className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{job}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-indigo-950/30 border border-indigo-500/30 text-xs text-indigo-200 leading-relaxed">
                  <strong>Xu hướng 4.0:</strong> {activeSubject.emerging40Trends}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-slate-800 pt-4 lg:pt-0 lg:pl-5">
                <div>
                  <div className="text-xs font-bold text-slate-200 mb-2">Khám phá nhanh các ngành đào tạo phù hợp:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSubject.suggestedMajorQueries.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => onSelectMajor(m)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#162033] hover:bg-blue-600 border border-blue-500/30 text-xs font-semibold text-blue-200 hover:text-white transition-colors cursor-pointer"
                      >
                        {m} →
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-bold text-slate-200 mb-2">Tổ hợp xét tuyển GDPT 2018 liên quan:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeSubject.gdpt2018Combos.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onSelectCombo(c)}
                        className="px-2.5 py-1 rounded-lg bg-[#162033] hover:bg-blue-600 border border-blue-500/35 text-xs font-mono font-bold text-blue-200 hover:text-white transition-colors cursor-pointer"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onOpenAIChat(
                      `Mình thích môn ${activeSubject.subject} ở bậc THPT, hãy phân tích cụ thể lộ trình chọn tổ hợp và những công việc triển vọng nhất giai đoạn 2026-2030.`
                    )
                  }
                  className="w-full py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Hỏi AI về hướng nghề từ môn {activeSubject.subject}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Nhu cầu nhân lực theo 6 vùng kinh tế */}
          <div className="p-5 bg-[#111521] border border-[#262a3a] rounded-2xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-400" />
                <span>Nhu Cầu Nhân Lực Theo 6 Vùng Kinh Tế (Hỗ Trợ Lập Nghiệp Địa Phương)</span>
              </h2>
              <span className="text-[11px] font-mono text-slate-400">
                Thích hợp với bạn muốn công tác tại tỉnh nhà / khu vực
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {REGIONAL_LABOR_HIGHLIGHTS.map((reg) => (
                <div key={reg.regionName} className="p-4 rounded-xl bg-[#0B0F18] border border-slate-800 space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-cyan-300">{reg.regionName}</div>
                    <div className="text-[11px] text-slate-400">{reg.keyProvinces}</div>
                    <div className="flex flex-wrap gap-1">
                      {reg.prioritySectors.map((s) => (
                        <span key={s} className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-[10px] text-emerald-300">
                          {s}
                        </span>
                      ))}
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">{reg.localCareerExamples}</p>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
                    {reg.majorKeywords.map((kw) => (
                      <button
                        key={kw}
                        type="button"
                        onClick={() => onSelectMajor(kw)}
                        className="px-2 py-1 rounded bg-[#161E31] hover:bg-blue-600 text-[11px] text-blue-200 hover:text-white border border-blue-500/30 cursor-pointer"
                      >
                        {kw} →
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ĐÀI QUAN SÁT LAO ĐỘNG & TRA CỨU MỨC LƯƠNG TỪNG NGÀNH */}
      {hubTab === 'labor' && (
        <div className="space-y-6">
          <div className="p-5 bg-[#111521] border border-[#262a3a] rounded-2xl space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-[#C6F135]" />
                  <span>Tra Cứu Nhanh: Ngành Học → Vị Trí Việc Làm, Nhà Tuyển Dụng &amp; Lương Thực Tế</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Khắc phục tình trạng chọn tên ngành mà chưa rõ công việc, doanh nghiệp tuyển dụng và mức lương thị trường.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={sectorSearchQuery}
                  onChange={(e) => setSectorSearchQuery(e.target.value)}
                  placeholder="Tìm ngành, nghề hoặc nhà tuyển dụng..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#0A0D14] border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {sectorProspectRows.slice(0, visibleProspectsLimit).map(({ majorName, detail }) => {
                const isCardExpanded = Boolean(expandedProspectKeys[majorName]);
                return (
                <div
                  key={majorName}
                  className="p-4 rounded-xl bg-[#0B0F18] border border-slate-800 hover:border-blue-500/50 transition-colors space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-mono text-cyan-400 block">{detail.sectorTitle}</span>
                        <h3 className="text-sm font-bold text-white">{majorName}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectMajor(majorName)}
                        className="px-2 py-1 rounded bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white border border-blue-500/40 text-[11px] font-bold shrink-0 cursor-pointer"
                      >
                        Xem ngành
                      </button>
                    </div>

                    <div className="p-2 rounded-lg bg-[#111726] border border-slate-800 text-[11px] font-mono space-y-0.5 tabular-nums">
                      <div className="text-slate-300">Mới ra trường: <strong className="text-emerald-300">{detail.salaryRange.fresher}</strong></div>
                      <div className="text-slate-300">Sau 2–5 năm: <strong className="text-cyan-300">{detail.salaryRange.midLevel}</strong></div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedProspectKeys((prev) => ({ ...prev, [majorName]: !prev[majorName] }))
                      }
                      aria-expanded={isCardExpanded}
                      className="text-[11px] font-semibold text-blue-300 hover:text-white cursor-pointer"
                    >
                      {isCardExpanded ? 'Thu gọn vị trí & nơi làm việc ▲' : 'Xem vị trí & nhà tuyển dụng ▼'}
                    </button>

                    <div className="nx-accordion-grid" data-open={isCardExpanded ? 'true' : 'false'}>
                      <div className="nx-accordion-inner space-y-1.5 pt-1">
                        <div className="text-xs text-slate-200">
                          <strong className="text-slate-400">Nghề cụ thể:</strong> {detail.directlyRelatedJobs.slice(0, 3).join('; ')}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          <strong>Nơi làm việc:</strong> {detail.employers.slice(0, 3).join(', ')}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
            {sectorProspectRows.length > visibleProspectsLimit && (
              <div className="flex justify-center pt-1">
                <button
                  type="button"
                  onClick={() => setVisibleProspectsLimit((prev) => prev + 6)}
                  className="px-4 py-2 rounded-xl border border-slate-700 hover:border-blue-500/50 bg-[#141923] text-xs font-semibold text-slate-200 hover:text-white cursor-pointer"
                >
                  Xem thêm {sectorProspectRows.length - visibleProspectsLimit} nhóm ngành
                </button>
              </div>
            )}
          </div>

          <LaborMarketObservatory />
        </div>
      )}

      {/* TAB 3: PHÂN LUỒNG CAO ĐẲNG THỰC HÀNH & LỘ TRÌNH DỰ PHÒNG */}
      {hubTab === 'pathways' && (
        <div className="bg-[#0B0F18] border border-slate-800 rounded-2xl">
          <AlternativePathsPlanner onOpenAIConsult={onOpenAIChat} />
        </div>
      )}
    </div>
  );
};
