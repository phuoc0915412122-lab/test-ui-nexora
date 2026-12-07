import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BookOpen, GraduationCap, Search } from 'lucide-react';
import { CAREER_CATALOG, getSelectableMajorKey } from '../../services/careerCatalog';
import { removeVietnameseTones } from '../../services/unifiedSearchEngine';
import { SectionHeader } from '../../ui/SectionHeader';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { formatSectorName } from '../../utils/admissionsFormatters';
import { CurriculumPortalModule } from '../shared/CurriculumPortalModule';
import { Reveal } from '../../ui/motion/Reveal';

interface MajorsPageProps {
  initialMode?: 'catalog' | 'curriculum';
  onModeChange?: (mode: 'catalog' | 'curriculum') => void;
  onSelectMajor: (majorKey: string) => void;
}

export const MajorsPage: React.FC<MajorsPageProps> = ({
  initialMode = 'catalog',
  onModeChange,
  onSelectMajor,
}) => {
  const [mode, setMode] = useState<'catalog' | 'curriculum'>(initialMode);

  const handleModeSwitch = (next: 'catalog' | 'curriculum') => {
    setMode(next);
    onModeChange?.(next);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [sectorFilter, setSectorFilter] = useState('ALL');
  const [visibleCount, setVisibleCount] = useState(60);
  const [curriculumSchool, setCurriculumSchool] = useState('TCT');

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const sectorCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const m of CAREER_CATALOG) {
      if (!m.sector) continue;
      counts.set(m.sector, (counts.get(m.sector) || 0) + 1);
    }
    return counts;
  }, []);

  const sectors = useMemo(() => {
    return [
      'ALL',
      ...Array.from(sectorCounts.keys()).sort((a, b) =>
        formatSectorName(a).localeCompare(formatSectorName(b), 'vi')
      ),
    ];
  }, [sectorCounts]);

  const filteredMajors = useMemo(() => {
    const q = removeVietnameseTones(searchQuery.trim());
    return CAREER_CATALOG.filter((m) => {
      const matchSector = sectorFilter === 'ALL' || m.sector === sectorFilter;
      const matchSearch =
        !q ||
        removeVietnameseTones(m.name).includes(q) ||
        m.codeTT09.toLowerCase().includes(q) ||
        (m.codeTT74 || '').toLowerCase().includes(q);
      return matchSector && matchSearch;
    });
  }, [searchQuery, sectorFilter]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title="DANH MỤC NGÀNH ĐÀO TẠO (TT 09 & TT 74) VÀ CHƯƠNG TRÌNH ĐÀO TẠO"
          subtitle="Tra cứu mã ngành cấp IV, tổ hợp xét tuyển, triển vọng việc làm hoặc chuyển sang tra cứu Học phần & Tín chỉ theo trường."
          rightSlot={
            <div className="flex border-b border-hairline bg-white">
              <button
                type="button"
                onClick={() => handleModeSwitch('catalog')}
                className={`px-3 py-1.5 font-bold text-xs cursor-pointer border-b-[2px] -mb-[1px] ${
                  mode === 'catalog'
                    ? 'border-brand text-brand-deep bg-surface-tint'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Danh mục {CAREER_CATALOG.length} Ngành
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('curriculum')}
                className={`px-3 py-1.5 font-bold text-xs cursor-pointer border-b-[2px] -mb-[1px] ${
                  mode === 'curriculum'
                    ? 'border-brand text-brand-deep bg-surface-tint'
                    : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                Học phần &amp; Chương trình đào tạo (Kiểu CTU)
              </button>
            </div>
          }
        />
      </Reveal>

      {mode === 'curriculum' ? (
        <CurriculumPortalModule
          schoolCode={curriculumSchool}
          allowSchoolSwitch
          onSchoolChange={setCurriculumSchool}
        />
      ) : (
        <>
          <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#475569] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(60);
                }}
                placeholder="Tìm tên ngành hoặc mã 7 chữ số TT 09 (VD: 7480201, Y khoa, Luật, Sư phạm...)"
                className="w-full pl-9 pr-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs"
              />
            </div>
            <select
              value={sectorFilter}
              onChange={(e) => {
                setSectorFilter(e.target.value);
                setVisibleCount(60);
              }}
              aria-label="Lọc theo nhóm ngành"
              className="px-3 py-2 rounded-[2px] border border-[#B8C4D0] bg-white text-xs font-semibold"
            >
              {sectors.map((s) => (
                <option key={s} value={s}>
                  {s === 'ALL'
                    ? `Tất cả nhóm ngành (${CAREER_CATALOG.length})`
                    : `${formatSectorName(s)} (${sectorCounts.get(s) || 0})`}
                </option>
              ))}
            </select>
          </div>

          <div className="text-xs text-[#475569]">
            Hiển thị <strong className="text-brand-deep tabular-nums">{Math.min(visibleCount, filteredMajors.length)}</strong> /{' '}
            <strong className="text-brand-deep tabular-nums">{filteredMajors.length}</strong> ngành đào tạo
          </div>

          {filteredMajors.length === 0 ? (
            <EmptyStateBanner
              variant="empty"
              title="Không tìm thấy ngành đào tạo phù hợp"
              description="Thử xóa từ khóa hoặc chuyển sang nhóm ngành khác."
              actionLabel="Xem tất cả ngành"
              onAction={() => {
                setSearchQuery('');
                setSectorFilter('ALL');
                setVisibleCount(60);
              }}
            />
          ) : (
            <>
              <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
                {filteredMajors.slice(0, visibleCount).map((m) => {
                  const key = getSelectableMajorKey(m);
                  return (
                    <div
                      key={key}
                      className="p-4 border-r border-b border-hairline flex flex-col justify-between gap-3 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-bold text-[11px]">
                            {m.codeTT09}
                          </span>
                          <span className="text-[11px] font-semibold text-[#475569] tabular-nums">
                            {m.institutionCodes?.length || 0} trường
                          </span>
                        </div>
                        <h2 className="font-bold text-sm text-[#0F172A] leading-snug flex items-start gap-1.5">
                          <GraduationCap className="w-4 h-4 text-brand shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{m.name}</span>
                        </h2>
                        <div className="text-[11px] text-[#475569]">
                          Tổ hợp phổ biến: <strong className="text-brand-deep">{(m.admissionsCombos || []).slice(0, 5).join(', ')}</strong>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-hairline">
                        <button
                          type="button"
                          onClick={() => onSelectMajor(key)}
                          className="inline-flex items-center gap-1 text-brand-deep hover:underline font-bold text-xs cursor-pointer"
                        >
                          <span>Xem chi tiết ngành</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (m.institutionCodes?.[0]) setCurriculumSchool(m.institutionCodes[0]);
                            setMode('curriculum');
                          }}
                          title="Xem học phần chương trình đào tạo"
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-surface-tint text-brand-deep text-[11px] font-semibold cursor-pointer"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Học phần</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
                </div>
              </div>

              {filteredMajors.length > visibleCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 60)}
                    className="px-5 py-2.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold cursor-pointer"
                  >
                    Xem thêm ngành ({visibleCount}/{filteredMajors.length})
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};
