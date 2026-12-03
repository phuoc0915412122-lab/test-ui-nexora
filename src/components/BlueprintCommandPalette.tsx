import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  Calendar,
  Compass,
  DollarSign,
  FileText,
  GraduationCap,
  Layers,
  MapPin,
  Scale,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { VERIFIED_COMBINATIONS_219 } from '../data/verifiedAdmissionDatabase';
import { resolveAuditedCareerProspects } from '../services/careerProspectsService';
import { removeVietnameseTones, searchMajors } from '../services/unifiedSearchEngine';

interface BlueprintCommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string, param?: string) => void;
  onOpenAIChat: (query?: string) => void;
  onToggleGrid: () => void;
  onTriggerIntro?: () => void;
}

type SearchCategoryTab = 'all' | 'majors' | 'unis' | 'combos' | 'routes';

const POPULAR_QUICK_QUERIES = [
  'Công nghệ thông tin',
  'Sư phạm Toán học',
  'Y khoa',
  'Logistics',
  'Kế toán',
  'Luật kinh tế',
  'BKA',
  'A00',
  'CA2'
];

export const BlueprintCommandPalette: React.FC<BlueprintCommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onOpenAIChat,
  onToggleGrid,
  onTriggerIntro
}) => {
  const [query, setQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState<SearchCategoryTab>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const normalizedQ = useMemo(() => removeVietnameseTones(query.trim()), [query]);

  const routeOptions = useMemo(
    () => [
      { id: 'home', route: '/', label: '01. Cố Vấn & Lộ Trình Chọn Nghề', desc: 'Chọn khối lớp 10–12, Holland, Tính cách, Giá trị nghề & Xuất E-Portfolio', icon: BookOpen },
      { id: 'to-hop', route: '/to-hop', label: `02. Tra Cứu ${VERIFIED_COMBINATIONS_219.length} Tổ Hợp Xét Tuyển`, desc: 'Lọc theo môn học, địa điểm, GDPT 2018 mới & tổ hợp cũ 2006', icon: Layers },
      { id: 'truong', route: '/truong', label: '03. Hồ Sơ 300 Trường Đại Học & Đời Sống SV', desc: 'Học phí từng ngành × kỳ, đánh giá thi cử, video YouTube & Đề án 2027', icon: Building2 },
      { id: 'lich-thi', route: '/lich-thi', label: '04. Lịch Thi ĐGNL / V-SAT & Hồ Sơ 2027', desc: 'Mốc nộp hồ sơ Bộ GD&ĐT, checklist giấy tờ, sơ tuyển CA-QĐ', icon: Calendar },
      { id: 'thi-truong', route: '/thi-truong', label: '05. Thị Trường Lao Động & Phân Luồng Sau THPT', desc: 'Cầu nối 11 môn THPT → Nghề, lương thực tế, Cao đẳng thực hành & Liên thông', icon: Compass },
      { id: 'nganh', route: '/nganh', label: 'Khám Phá Danh Mục Ngành Học', desc: 'Chi tiết công việc cụ thể, yêu cầu thể chất – tâm lý & điểm chuẩn', icon: GraduationCap },
      { id: 'tinh-diem', route: '/tinh-diem', label: 'Máy Tính Điểm Xét Tuyển', desc: 'Tính điểm chuẩn xác theo 40 công thức Bộ GD&ĐT', icon: Calculator },
      { id: 'diem-chuan', route: '/diem-chuan', label: 'Điểm Chuẩn Tham Chiếu Đa Thang Điểm', desc: 'Phân tách thang 30, 40, 100, 1200', icon: Scale },
      { id: 'hoc-phi', route: '/hoc-phi', label: 'Khám Phá Học Phí & Chi Phí Sinh Hoạt', desc: 'Lọc theo ngân sách gia đình & miễn giảm NĐ 116', icon: DollarSign },
      { id: 'ban-do', route: '/ban-do', label: 'Bản Đồ Cơ Sở Đào Tạo', desc: 'Xác định tỉnh/thành phố, trụ sở chính vs phân hiệu', icon: MapPin },
      { id: 'so-sanh', route: '/so-sanh', label: 'So Sánh Các Trường Đã Lưu', desc: 'Đối chiếu đa trường & chuẩn bị hồ sơ cá nhân', icon: Scale },
      { id: 'nguon-du-lieu', route: '/nguon-du-lieu', label: 'Minh Bạch Nguồn Dữ Liệu Pháp Lý', desc: 'Đối soát Thông tư 06/2026, TT 74/2026 & kiểm chứng độc lập', icon: FileText }
    ],
    []
  );

  const filteredRoutes = useMemo(() => {
    if (categoryTab !== 'all' && categoryTab !== 'routes') return [];
    return routeOptions.filter(
      (r) =>
        !normalizedQ ||
        removeVietnameseTones(r.label).includes(normalizedQ) ||
        removeVietnameseTones(r.desc).includes(normalizedQ)
    );
  }, [routeOptions, normalizedQ, categoryTab]);

  const filteredMajors = useMemo(() => {
    if (categoryTab !== 'all' && categoryTab !== 'majors') return [];
    if (!normalizedQ && categoryTab === 'all') return [];
    const results = searchMajors({ searchQuery: query.trim() });
    const deduped = new Map<string, (typeof results)[number] & { prospect: ReturnType<typeof resolveAuditedCareerProspects>; schoolSetCount: number }>();
    for (const r of results) {
      const key = r.majorName.trim().toLowerCase();
      const existing = deduped.get(key);
      if (existing) {
        existing.schoolSetCount += 1;
      } else {
        deduped.set(key, {
          ...r,
          prospect: resolveAuditedCareerProspects(r.majorName, r.institutionCode),
          schoolSetCount: 1
        });
      }
    }
    return Array.from(deduped.values()).slice(0, categoryTab === 'majors' ? 12 : 6);
  }, [query, normalizedQ, categoryTab]);

  const filteredCombos = useMemo(() => {
    if (categoryTab !== 'all' && categoryTab !== 'combos') return [];
    return VERIFIED_COMBINATIONS_219.filter(
      (c) =>
        !normalizedQ ||
        removeVietnameseTones(c.code).includes(normalizedQ) ||
        removeVietnameseTones(c.name).includes(normalizedQ) ||
        c.subjects.some((s) => removeVietnameseTones(s).includes(normalizedQ))
    ).slice(0, categoryTab === 'combos' ? 12 : 6);
  }, [normalizedQ, categoryTab]);

  const filteredUnis = useMemo(() => {
    if (categoryTab !== 'all' && categoryTab !== 'unis') return [];
    return AUDITED_INSTITUTIONS_300.filter(
      (u) =>
        !normalizedQ ||
        removeVietnameseTones(u.code || u.institution_code).includes(normalizedQ) ||
        removeVietnameseTones(u.official_name).includes(normalizedQ) ||
        removeVietnameseTones(u.verified_province_city).includes(normalizedQ)
    ).slice(0, categoryTab === 'unis' ? 12 : 6);
  }, [normalizedQ, categoryTab]);

  const flatActions = useMemo(() => {
    const items: Array<{ route: string; param?: string }> = [];
    for (const r of filteredRoutes) items.push({ route: r.id });
    for (const m of filteredMajors) items.push({ route: 'nganh-detail', param: m.majorName });
    for (const c of filteredCombos) items.push({ route: 'to-hop-detail', param: c.code });
    for (const u of filteredUnis) items.push({ route: 'truong-detail', param: u.code });
    return items;
  }, [filteredRoutes, filteredMajors, filteredCombos, filteredUnis]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, categoryTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        return;
      }
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' && flatActions.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % flatActions.length);
      } else if (e.key === 'ArrowUp' && flatActions.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + flatActions.length) % flatActions.length);
      } else if (e.key === 'Enter' && flatActions.length > 0) {
        e.preventDefault();
        const target = flatActions[activeIndex] || flatActions[0];
        if (target) {
          onNavigate(target.route, target.param);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, flatActions, activeIndex, onNavigate]);

  if (!isOpen) return null;

  let runningIndex = 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.14 }}
      className="fixed inset-0 z-[999999] bg-black/70 flex items-start justify-center pt-12 sm:pt-20 px-4"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Tìm nhanh toàn hệ thống"
        initial={{ opacity: 0, scale: 0.97, y: -8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="w-full max-w-3xl bg-[#0C0D0E] border border-[#262630] text-[#EAEAE3] shadow-2xl rounded-xl overflow-hidden flex flex-col font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Search Input */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#262630] bg-[#141518]">
          <Search className="w-5 h-5 text-blue-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm không dấu: cntt, su pham, y khoa, bka, a00, hai phong, cao dang..."
            className="flex-1 bg-transparent border-none text-white placeholder-slate-400 text-sm focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Xóa từ khóa"
              className="min-w-[36px] min-h-[36px] flex items-center justify-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span className="text-[11px] font-mono text-slate-400 px-1.5 py-0.5 border border-[#262630] rounded">
            ESC
          </span>
        </div>

        {/* Category filter pills + Quick AI ask */}
        <div className="px-4 py-2 bg-[#0E0F12] border-b border-[#1c1d22] flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-1">
            {[
              { id: 'all' as const, label: 'Tất cả' },
              { id: 'majors' as const, label: 'Ngành & Nghề' },
              { id: 'unis' as const, label: '300 Trường ĐH' },
              { id: 'combos' as const, label: `${VERIFIED_COMBINATIONS_219.length} Tổ hợp` },
              { id: 'routes' as const, label: 'Chức năng' }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryTab(tab.id)}
                className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                  categoryTab === tab.id
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-[#161820] text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 font-mono text-[#888888]">
            <button
              type="button"
              onClick={() => {
                onToggleGrid();
                onClose();
              }}
              className="hover:text-[#C6F135] transition-colors cursor-pointer hidden sm:inline"
            >
              [⌥G] Lưới
            </button>
            {onTriggerIntro && (
              <button
                type="button"
                onClick={() => {
                  onTriggerIntro();
                  onClose();
                }}
                className="hover:text-[#C6F135] transition-colors cursor-pointer hidden sm:inline"
              >
                Intro
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onOpenAIChat(query);
                onClose();
              }}
              className="text-[#60A5FA] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-[#C6F135]" />
              <span>Hỏi AI &quot;{query || 'tư vấn chọn ngành'}&quot;</span>
            </button>
          </div>
        </div>

        {/* Quick suggestions when query is empty */}
        {!query.trim() && (
          <div className="px-4 py-2 bg-[#101218] border-b border-[#1c1d22] flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-mono text-slate-400 mr-1">Gợi ý nhanh:</span>
            {POPULAR_QUICK_QUERIES.map((qItem) => (
              <button
                key={qItem}
                type="button"
                onClick={() => setQuery(qItem)}
                className="px-2 py-0.5 rounded-md bg-[#171B26] hover:bg-[#2563EB] border border-[#2a3042] text-[11px] text-slate-200 hover:text-white cursor-pointer transition-colors"
              >
                {qItem}
              </button>
            ))}
          </div>
        )}

        {/* Results Container */}
        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#1c1d22] p-2.5 space-y-3">
          {/* 1. Routes */}
          {filteredRoutes.length > 0 && (
            <div>
              <div className="px-2 py-1 text-[10px] font-mono uppercase text-[#888888] tracking-wider">
                ĐIỀU HƯỚNG TÍNH NĂNG
              </div>
              <div className="space-y-1 mt-1">
                {filteredRoutes.map((item) => {
                  const Icon = item.icon;
                  const idx = runningIndex++;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onNavigate(item.id);
                        onClose();
                      }}
                      className="relative w-full text-left px-3 py-2 rounded-lg flex items-center justify-between group transition-colors cursor-pointer"
                    >
                      {isHighlighted && (
                        <motion.span
                          layoutId="cmd-palette-active-row"
                          transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                          className="absolute inset-0 rounded-lg bg-[#1a1f2e] border-l-2 border-blue-500 pointer-events-none"
                        />
                      )}
                      <div className="relative z-10 flex items-center gap-2.5">
                        <Icon className="w-4 h-4 text-blue-400 shrink-0" />
                        <div>
                          <div className="text-xs font-semibold text-white">{item.label}</div>
                          <div className="text-[11px] text-slate-400">{item.desc}</div>
                        </div>
                      </div>
                      <ArrowRight className="relative z-10 w-3.5 h-3.5 text-slate-400 group-hover:text-blue-400" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. Majors & Specific Jobs */}
          {filteredMajors.length > 0 && (
            <div className="pt-2">
              <div className="px-2 py-1 text-[10px] font-mono uppercase text-[#C6F135] tracking-wider flex items-center gap-1.5">
                <Briefcase className="w-3 h-3" />
                <span>NGÀNH ĐÀO TẠO &amp; VỊ TRÍ VIỆC LÀM CỤ THỂ ({filteredMajors.length})</span>
              </div>
              <div className="space-y-1.5 mt-1">
                {filteredMajors.map((major) => {
                  const idx = runningIndex++;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={`${major.majorName}-${major.institutionCode}`}
                      type="button"
                      onClick={() => {
                        onNavigate('nganh-detail', major.majorName);
                        onClose();
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#182032] border-[#C6F135]'
                          : 'bg-[#121316] border-[#22232a] hover:border-[#3b82f6]'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="text-xs font-bold text-white">{major.majorName}</div>
                        <div className="text-[11px] text-slate-300">
                          Nghề cụ thể: {major.prospect.directlyRelatedJobs.slice(0, 2).join('; ')}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-mono text-emerald-300 block">
                          {major.prospect.salaryRange.fresher}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {major.schoolSetCount} bản ghi khớp · Tổ hợp {major.combinations.slice(0, 3).join(', ')}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Combinations */}
          {filteredCombos.length > 0 && (
            <div className="pt-2">
              <div className="px-2 py-1 text-[10px] font-mono uppercase text-[#888888] tracking-wider">
                MÃ TỔ HỢP XÉT TUYỂN ({filteredCombos.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mt-1">
                {filteredCombos.map((combo) => {
                  const idx = runningIndex++;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={combo.code}
                      type="button"
                      onClick={() => {
                        onNavigate('to-hop-detail', combo.code);
                        onClose();
                      }}
                      className={`text-left p-2.5 rounded-lg border transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#182032] border-[#C6F135]'
                          : 'bg-[#121316] border-[#22232a] hover:border-[#3b82f6]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-sm text-[#C6F135]">{combo.code}</span>
                        <span className="text-[10px] font-mono text-[#94A3B8]">
                          {combo.subjects.length} môn
                        </span>
                      </div>
                      <div className="text-xs text-[#EAEAE3] truncate mt-0.5">{combo.name}</div>
                      <div className="text-[10px] text-[#888888] mt-1">{combo.subjects.join(' · ')}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. Universities */}
          {filteredUnis.length > 0 && (
            <div className="pt-2">
              <div className="px-2 py-1 text-[10px] font-mono uppercase text-[#888888] tracking-wider">
                CƠ SỞ ĐÀO TẠO &amp; HỌC VIỆN ({filteredUnis.length})
              </div>
              <div className="space-y-1 mt-1">
                {filteredUnis.map((uni) => {
                  const idx = runningIndex++;
                  const isHighlighted = idx === activeIndex;
                  return (
                    <button
                      key={uni.code}
                      type="button"
                      onClick={() => {
                        onNavigate('truong-detail', uni.code);
                        onClose();
                      }}
                      className={`w-full text-left p-2.5 rounded-lg border flex items-center justify-between transition-colors cursor-pointer ${
                        isHighlighted
                          ? 'bg-[#182032] border-[#C6F135]'
                          : 'bg-[#121316] border-[#22232a] hover:border-[#C6F135]'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono font-bold text-xs text-[#60A5FA] bg-[#2563EB]/15 border border-[#3B82F6]/30 px-1.5 py-0.5 rounded shrink-0">
                          {uni.code}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs text-white font-semibold truncate">{uni.official_name}</div>
                          <div className="text-[10px] text-[#94A3B8]">
                            {uni.verified_province_city} · Đời sống, học phí kỳ &amp; điểm chuẩn
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-mono text-[#C6F135] shrink-0 ml-2">
                        Xem hồ sơ →
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {flatActions.length === 0 && (
            <div className="p-6 text-center space-y-2">
              <p className="text-xs text-slate-300">
                Không tìm thấy mục nào khớp với &quot;{query}&quot; trong danh mục hiện tại.
              </p>
              <button
                type="button"
                onClick={() => {
                  onOpenAIChat(query);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-lg bg-[#2563EB] hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hỏi Trợ Lý AI về &quot;{query}&quot;</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="px-4 py-2.5 border-t border-[#262630] bg-[#0E0F12] flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>↑ ↓ để di chuyển · Enter để mở ngay · Gõ không dấu tự động nhận diện</span>
          <span className="text-amber-400 font-semibold">NEXORA · 2027</span>
        </div>
      </motion.div>
    </motion.div>
  );
};
