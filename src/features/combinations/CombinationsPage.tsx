import React, { useMemo, useState } from 'react';
import { ArrowRight, Layers, Search } from 'lucide-react';
import {
  HIGH_SCHOOL_SUBJECTS,
  searchCombinations,
  type ComboCategoryFilter,
  type ComboSortOption,
} from '../../services/unifiedSearchEngine';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { SectionHeader } from '../../ui/SectionHeader';
import { PortalBadge } from '../../ui/PortalBadge';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { Reveal } from '../../ui/motion/Reveal';

interface CombinationsPageProps {
  onSelectCombo: (code: string) => void;
}

const CATEGORY_TABS: Array<{ id: ComboCategoryFilter; label: string }> = [
  { id: 'ALL', label: 'Tất cả (350)' },
  { id: 'KHTN_KY_THUAT', label: 'KHTN & Kỹ thuật' },
  { id: 'GDPT_MOI', label: 'GDPT 2018 mới' },
  { id: 'XA_HOI_NGOAI_NGU', label: 'Xã hội & Ngoại ngữ' },
  { id: 'NANG_KHIEU_KHAC', label: 'Năng khiếu & Đặc thù' },
];

export const CombinationsPage: React.FC<CombinationsPageProps> = ({ onSelectCombo }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<ComboCategoryFilter>('ALL');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<ComboSortOption>('popular');
  const [hideLegacy2006, setHideLegacy2006] = useState(false);

  const results = useMemo(() => {
    const base = searchCombinations({
      searchQuery,
      category,
      selectedSubjects,
      sortBy,
    });
    return hideLegacy2006 ? base.filter((r) => !r.combo.isLegacy2006) : base;
  }, [searchQuery, category, selectedSubjects, sortBy, hideLegacy2006]);

  const toggleSubject = (sub: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`DANH MỤC ${VERIFIED_COMBINATIONS_219.length} TỔ HỢP MÔN XÉT TUYỂN ĐẠI HỌC`}
          subtitle="Tra cứu theo mã tổ hợp (A00, D01, X06, CA1–CA4, Q00...), môn thi GDPT 2018, nhóm ngành và số trường sử dụng."
        />
      </Reveal>

      {/* Filter Box */}
      <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã tổ hợp (A00, D01, X06, H00...) hoặc tên môn (Toán, Địa lý, Hóa học...)"
              className="w-full pl-9 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs text-[#0F172A]"
            />
          </div>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ComboSortOption)}
            aria-label="Sắp xếp danh sách tổ hợp"
            className="px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold text-[#0F172A]"
          >
            <option value="popular">Phổ biến nhất</option>
            <option value="schools_desc">Nhiều trường xét tuyển nhất</option>
            <option value="majors_desc">Nhiều ngành xét tuyển nhất</option>
            <option value="code_asc">Mã A → Z</option>
            <option value="code_desc">Mã Z → A</option>
          </select>
          <label className="inline-flex items-center gap-2 px-3 py-2 rounded-[2px] border border-[#CBD5E1] bg-white cursor-pointer">
            <input
              type="checkbox"
              checked={hideLegacy2006}
              onChange={(e) => setHideLegacy2006(e.target.checked)}
              className="w-4 h-4 accent-brand"
            />
            <span className="font-semibold">Ẩn 43 tổ hợp KHTN/KHXH 2006</span>
          </label>
        </div>

        <div className="flex flex-wrap border-b border-hairline">
          {CATEGORY_TABS.map((tab) => {
            const active = category === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3 py-2 text-xs font-bold border-b-2 -mb-[1px] cursor-pointer transition-colors ${
                  active
                    ? 'border-brand text-brand-deep bg-surface-tint'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="pt-1">
          <div className="text-[11px] font-bold text-[#475569] mb-1.5">
            Lọc theo môn học cụ thể (chọn tối đa 3 môn):
          </div>
          <div className="flex flex-wrap gap-1.5">
            {HIGH_SCHOOL_SUBJECTS.map((sub) => {
              const active = selectedSubjects.includes(sub);
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => toggleSubject(sub)}
                  className={`px-2.5 py-1 rounded-[2px] text-[11px] font-semibold border cursor-pointer ${
                    active
                      ? 'bg-brand-deep text-white border-brand-deep'
                      : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                  }`}
                >
                  {sub}
                </button>
              );
            })}
            {selectedSubjects.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedSubjects([])}
                className="px-2.5 py-1 rounded-[2px] text-[11px] font-bold text-[#991B1B] bg-[#FEE2E2] border border-[#FCA5A5] cursor-pointer"
              >
                Xóa môn lọc
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#475569]">
        <span>
          Hiển thị <strong className="text-brand-deep tabular-nums">{results.length}</strong> tổ hợp phù hợp
        </span>
      </div>

      {results.length === 0 ? (
        <EmptyStateBanner
          variant="empty"
          title="Không tìm thấy tổ hợp môn phù hợp"
          description="Thử bỏ bớt môn lọc hoặc xóa từ khóa tìm kiếm để xem toàn bộ 350 tổ hợp môn chuẩn Bộ GD&ĐT."
          actionLabel="Xem toàn bộ 350 tổ hợp"
          onAction={() => {
            setSearchQuery('');
            setCategory('ALL');
            setSelectedSubjects([]);
            setHideLegacy2006(false);
          }}
        />
      ) : (
        <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
          {results.map(({ combo, matchingSchoolsCount, matchingMajorsCount }) => {
            const isEmptyCombo = matchingSchoolsCount === 0 && matchingMajorsCount === 0;
            return (
            <div
              key={combo.code}
              className={`p-4 border-r border-b border-hairline flex flex-col justify-between gap-3 transition-colors ${
                isEmptyCombo ? 'bg-[#F8FAFC]/70 hover:bg-[#F1F5F9]/80' : 'hover:bg-[#F8FAFC]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`px-2.5 py-1 rounded-[2px] font-mono font-extrabold text-sm ${
                        isEmptyCombo ? 'bg-[#475569] text-white' : 'bg-brand-deep text-white'
                      }`}
                    >
                      {combo.code}
                    </span>
                    {combo.isLegacy2006 ? (
                      <PortalBadge tone="warning">Chương trình 2006 cũ</PortalBadge>
                    ) : isEmptyCombo ? (
                      <PortalBadge tone="neutral">Chưa có trường tuyển 2026</PortalBadge>
                    ) : null}
                  </div>
                  <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                    {matchingSchoolsCount} trường · {matchingMajorsCount} ngành
                  </span>
                </div>

                <div className="font-bold text-sm text-[#0F172A] leading-snug">
                  {combo.subjects.join(' – ')}
                </div>

                {combo.gdpt2018Transition?.equivalentCode && (
                  <div className="text-[11px] text-brand-deep bg-surface-tint border border-brand-tint rounded-[2px] px-2 py-1 font-semibold">
                    Tương đương GDPT 2018: {combo.gdpt2018Transition.equivalentCode}
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-hairline">
                <button
                  type="button"
                  onClick={() => onSelectCombo(combo.code)}
                  className="inline-flex items-center gap-1.5 text-brand-deep hover:underline font-bold text-xs cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Xem chi tiết &amp; Trường xét {combo.code}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
            );
          })}
          </div>
        </div>
      )}
    </div>
  );
};
