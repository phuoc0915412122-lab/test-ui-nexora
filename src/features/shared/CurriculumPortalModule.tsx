import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Info, Search, X } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import {
  getAllCurriculumInstitutions,
  getInstitutionCurriculum,
  type CurriculumCourse,
  type CurriculumMajorProgram,
} from '../../services/curriculumService';

interface CurriculumPortalModuleProps {
  schoolCode?: string;
  initialMajorHint?: string;
  allowSchoolSwitch?: boolean;
  onSchoolChange?: (nextCode: string) => void;
}

export const CurriculumPortalModule: React.FC<CurriculumPortalModuleProps> = ({
  schoolCode = 'TCT',
  initialMajorHint = '',
  allowSchoolSwitch = false,
  onSchoolChange,
}) => {
  const { accentColor, accentDeepColor } = useTheme();
  const [activeSchoolCode, setActiveSchoolCode] = useState<string>(schoolCode.toUpperCase());
  const [selectedFacultyId, setSelectedFacultyId] = useState<string>('ALL');
  const [selectedMajorKey, setSelectedMajorKey] = useState<string>('');
  const [courseSearch, setCourseSearch] = useState<string>('');
  const [activeCourseDetail, setActiveCourseDetail] = useState<CurriculumCourse | null>(null);
  const [schoolFilterText, setSchoolFilterText] = useState<string>('');

  useEffect(() => {
    setActiveSchoolCode(schoolCode.toUpperCase());
  }, [schoolCode]);

  const allSchools = useMemo(() => getAllCurriculumInstitutions(), []);
  const filteredSchools = useMemo(() => {
    const q = schoolFilterText.trim().toLowerCase();
    if (!q) return allSchools;
    return allSchools.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    );
  }, [allSchools, schoolFilterText]);

  const curriculum = useMemo(() => getInstitutionCurriculum(activeSchoolCode), [activeSchoolCode]);

  useEffect(() => {
    setSelectedFacultyId('ALL');
    setCourseSearch('');
    setActiveCourseDetail(null);

    const hintNorm = initialMajorHint.trim().toLowerCase();
    if (hintNorm && curriculum.allMajors.length > 0) {
      const hit = curriculum.allMajors.find(
        (m) =>
          m.majorName.toLowerCase().includes(hintNorm) ||
          hintNorm.includes(m.majorName.toLowerCase()) ||
          m.majorCode === hintNorm
      );
      if (hit) {
        setSelectedFacultyId(hit.facultyId);
        setSelectedMajorKey(`${hit.facultyId}::${hit.majorCode}::${hit.majorName}`);
        return;
      }
    }

    const first = curriculum.allMajors[0];
    if (first) {
      setSelectedMajorKey(`${first.facultyId}::${first.majorCode}::${first.majorName}`);
    } else {
      setSelectedMajorKey('');
    }
  }, [curriculum, initialMajorHint]);

  const visibleMajors = useMemo<CurriculumMajorProgram[]>(() => {
    if (selectedFacultyId === 'ALL') {
      return curriculum.allMajors;
    }
    return curriculum.faculties.find((f) => f.facultyId === selectedFacultyId)?.majors || [];
  }, [curriculum, selectedFacultyId]);

  const selectedMajor = useMemo<CurriculumMajorProgram | null>(() => {
    const exact = visibleMajors.find(
      (m) => `${m.facultyId}::${m.majorCode}::${m.majorName}` === selectedMajorKey
    );
    return exact || visibleMajors[0] || curriculum.allMajors[0] || null;
  }, [visibleMajors, selectedMajorKey, curriculum]);

  const filteredCourses = useMemo(() => {
    if (!selectedMajor) return [];
    const q = courseSearch.trim().toLowerCase();
    if (!q) return selectedMajor.courses;
    return selectedMajor.courses.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.group || '').toLowerCase().includes(q)
    );
  }, [selectedMajor, courseSearch]);

  const displayedCreditsSum = useMemo(
    () => filteredCourses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0),
    [filteredCourses]
  );

  return (
    <section
      aria-label={`Chương trình đào tạo & Học phần - ${curriculum.schoolName}`}
      className="rounded-[2px] border border-hairline bg-white text-[#0F172A] p-4 sm:p-6 space-y-5"
    >
      <div className="text-center space-y-1">
        <h2
          className="text-lg sm:text-2xl font-extrabold uppercase tracking-wide"
          style={{ color: accentDeepColor }}
        >
          CHƯƠNG TRÌNH ĐÀO TẠO &amp; HỌC PHẦN
        </h2>
        <p className="text-xs sm:text-sm font-semibold text-[#475569]">
          {curriculum.schoolName} ({curriculum.schoolCode})
        </p>
      </div>

      {allowSchoolSwitch && (
        <div className="p-3 rounded-[2px] border border-hairline bg-[#F8FAFC] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[#475569]" aria-hidden="true" />
            <input
              type="text"
              value={schoolFilterText}
              onChange={(e) => setSchoolFilterText(e.target.value)}
              placeholder="Lọc nhanh trường (VD: Cần Thơ, BKA, NEU, FPT)..."
              className="w-full pl-8 pr-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
            />
          </div>
          <select
            value={activeSchoolCode}
            onChange={(e) => {
              const next = e.target.value.toUpperCase();
              setActiveSchoolCode(next);
              onSchoolChange?.(next);
            }}
            aria-label="Chọn trường đại học xem chương trình đào tạo"
            className="flex-1 px-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white text-xs font-medium text-[#0F172A]"
          >
            {filteredSchools.map((s) => (
              <option key={s.code} value={s.code}>
                [{s.code}] {s.name} ({s.city}){s.hasOfficial ? ' · Chương trình đào tạo chính thức' : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Tầng 1: Khung 2 cột Khoa & Ngành kiểu CTU */}
      <div className="grid grid-cols-1 md:grid-cols-2 border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white">
        <div className="flex flex-col border-b md:border-b-0 md:border-r border-[#B8C4D0]">
          <div
            className="px-3.5 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: accentColor }}
          >
            KHOA ĐÀO TẠO
          </div>
          <div className="h-56 overflow-y-auto divide-y divide-[#D8DDE2] bg-white">
            <button
              type="button"
              onClick={() => {
                setSelectedFacultyId('ALL');
                const first = curriculum.allMajors[0];
                if (first) setSelectedMajorKey(`${first.facultyId}::${first.majorCode}::${first.majorName}`);
              }}
              className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                selectedFacultyId === 'ALL'
                  ? 'bg-surface-tint font-bold text-brand-deep'
                  : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
              }`}
            >
              <span>Tất cả các khoa</span>
              <span className="text-[11px] font-mono text-[#475569] tabular-nums">({curriculum.allMajors.length} ngành)</span>
            </button>
            {curriculum.faculties.map((fac) => {
              const isSelected = selectedFacultyId === fac.facultyId;
              return (
                <button
                  key={fac.facultyId}
                  type="button"
                  onClick={() => {
                    setSelectedFacultyId(fac.facultyId);
                    const first = fac.majors[0];
                    if (first) setSelectedMajorKey(`${first.facultyId}::${first.majorCode}::${first.majorName}`);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-surface-tint font-bold text-brand-deep'
                      : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
                  }`}
                >
                  <span className="leading-snug">{fac.facultyName}</span>
                  <span className="text-[11px] font-mono text-[#475569] shrink-0 tabular-nums">({fac.majors.length})</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col">
          <div
            className="px-3.5 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: accentColor }}
          >
            NGÀNH ĐÀO TẠO
          </div>
          <div className="h-56 overflow-y-auto divide-y divide-[#D8DDE2] bg-white">
            {visibleMajors.map((maj) => {
              const key = `${maj.facultyId}::${maj.majorCode}::${maj.majorName}`;
              const isSelected =
                selectedMajor &&
                `${selectedMajor.facultyId}::${selectedMajor.majorCode}::${selectedMajor.majorName}` === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setSelectedMajorKey(key);
                    setActiveCourseDetail(null);
                  }}
                  className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    isSelected
                      ? 'bg-surface-tint font-bold text-brand-deep'
                      : 'bg-white hover:bg-[#F8FAFC] text-[#0F172A]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="leading-snug truncate">{maj.majorName}</div>
                    <div className="text-[11px] text-[#475569] font-normal truncate">{maj.programType}</div>
                  </div>
                  <span className="text-[11px] font-mono text-[#475569] shrink-0 tabular-nums">{maj.majorCode}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tầng 2: Bảng học phần (chỉ hiển thị cho ngành có dữ liệu chính thức từ trường) */}
      {selectedMajor && (
        <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white">
          <div
            className="px-4 py-2.5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-2"
            style={{ backgroundColor: accentColor }}
          >
            <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wide leading-snug">
              {selectedMajor.facultyName} - NGÀNH {selectedMajor.majorName} - MÃ NGÀNH: {selectedMajor.majorCode}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded bg-white/15 border border-white/30 text-[11px] font-semibold">
                {selectedMajor.sourceLabel}
              </span>
              {selectedMajor.isOfficialCourseTable && selectedMajor.courses.length > 0 && (
                <div className="relative">
                  <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-[#475569]" aria-hidden="true" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Tìm mã / tên học phần..."
                    className="pl-6 pr-2 py-1 rounded text-[11px] bg-white text-[#0F172A] border border-white/40 placeholder:text-[#64748B] w-44"
                  />
                </div>
              )}
            </div>
          </div>

          {selectedMajor.isOfficialCourseTable && selectedMajor.courses.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="nx-portal-table">
                <thead>
                  <tr>
                    <th className="w-14 text-center border-r border-[#B8C4D0]">Stt</th>
                    <th className="w-32 border-r border-[#B8C4D0]">Mã học phần</th>
                    <th className="border-r border-[#B8C4D0]">Tên học phần</th>
                    <th className="w-36 border-r border-[#B8C4D0]">Tiên quyết</th>
                    <th className="w-24 text-center">Số tín chỉ</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCourses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#475569] text-xs">
                        Không tìm thấy học phần khớp &ldquo;{courseSearch}&rdquo;.
                      </td>
                    </tr>
                  ) : (
                    filteredCourses.map((course, idx) => {
                      const isSelectedCourse = activeCourseDetail?.code === course.code;
                      return (
                        <tr key={`${course.code}-${idx}`}>
                          <td className="text-center font-mono text-[#475569] border-r border-[#D8DDE2] tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="font-mono font-semibold text-[#0F172A] border-r border-[#D8DDE2] whitespace-nowrap">
                            {course.code}
                          </td>
                          <td className="border-r border-[#D8DDE2]">
                            <button
                              type="button"
                              onClick={() =>
                                setActiveCourseDetail((prev) => (prev?.code === course.code ? null : course))
                              }
                              style={{ color: accentColor }}
                              className={`text-left font-medium hover:underline cursor-pointer inline-flex items-center gap-1.5 ${
                                isSelectedCourse ? 'underline font-bold' : ''
                              }`}
                            >
                              <span>{course.name}</span>
                              <Info className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                            </button>
                          </td>
                          <td className="font-mono text-[11px] text-[#475569] border-r border-[#D8DDE2]">
                            {course.prereq || '—'}
                          </td>
                          <td className="text-center font-mono font-semibold text-[#0F172A] tabular-nums">
                            {course.credits}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="bg-surface-tint border-t-2 border-[#B8C4D0] text-xs font-bold text-[#0F172A]">
                    <td colSpan={2} className="py-2.5 px-3">
                      Tổng số học phần: <span className="font-mono tabular-nums">{filteredCourses.length}</span>
                    </td>
                    <td colSpan={2} className="py-2.5 px-3 text-[#475569] font-medium">
                      Định mức toàn khóa: ~{selectedMajor.totalCreditsTarget} tín chỉ ({selectedMajor.programType})
                    </td>
                    <td className="py-2.5 px-3 text-center font-mono text-brand-deep tabular-nums">
                      {displayedCreditsSum} TC
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className="p-5 sm:p-6 bg-white space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 rounded-[2px] border border-hairline bg-[#F8FAFC]">
                  <div className="text-[11px] font-bold uppercase text-[#64748B]">Bậc &amp; Hệ đào tạo</div>
                  <div className="font-bold text-sm text-brand-deep mt-0.5">
                    Đại học chính quy · {selectedMajor.programType}
                  </div>
                </div>
                <div className="p-3 rounded-[2px] border border-hairline bg-[#F8FAFC]">
                  <div className="text-[11px] font-bold uppercase text-[#64748B]">Định mức tham khảo</div>
                  <div className="font-bold text-sm text-[#0F172A] mt-0.5">
                    ~{selectedMajor.totalCreditsTarget} tín chỉ (4 – 6 năm)
                  </div>
                </div>
                <div className="p-3 rounded-[2px] border border-hairline bg-[#F8FAFC]">
                  <div className="text-[11px] font-bold uppercase text-[#64748B]">Đơn vị chuyên môn</div>
                  <div className="font-bold text-sm text-[#0F172A] mt-0.5">{selectedMajor.facultyName}</div>
                </div>
              </div>
              <div className="p-4 rounded-[2px] border border-brand-tint bg-surface-tint flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-[#334155] leading-relaxed">
                  Danh mục mã học phần chi tiết cho ngành <strong>{selectedMajor.majorName}</strong> chưa được nhà trường công bố dưới dạng bảng mở. Bạn vui lòng tra cứu trực tiếp khung chương trình chính thức trên cổng của trường.
                </p>
                {(selectedMajor.sourceUrl || curriculum.sourceUrl) && (
                  <a
                    href={selectedMajor.sourceUrl || curriculum.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] text-white font-bold whitespace-nowrap shrink-0"
                    style={{ backgroundColor: accentColor }}
                  >
                    <span>Mở cổng đào tạo trường</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}

          {selectedMajor.isOfficialCourseTable && activeCourseDetail && (
            <div className="p-3.5 bg-surface-tint border-t border-brand-tint flex items-start justify-between gap-3 text-xs text-[#0F172A]">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded-[2px] bg-brand text-white font-mono font-bold text-[11px]">
                    {activeCourseDetail.code}
                  </span>
                  <strong className="text-sm text-brand-deep">{activeCourseDetail.name}</strong>
                  <span className="px-2 py-0.5 rounded-[2px] bg-white border border-brand-tint font-mono text-[11px]">
                    {activeCourseDetail.credits} tín chỉ
                  </span>
                  {activeCourseDetail.semester && (
                    <span className="px-2 py-0.5 rounded-[2px] bg-white border border-brand-tint font-mono text-[11px]">
                      Học kỳ {activeCourseDetail.semester}
                    </span>
                  )}
                  {activeCourseDetail.group && (
                    <span className="px-2 py-0.5 rounded-[2px] bg-white border border-brand-tint text-[11px]">
                      {activeCourseDetail.group}
                    </span>
                  )}
                </div>
                <p className="text-[#334155] leading-relaxed">
                  <strong>Học phần tiên quyết:</strong> {activeCourseDetail.prereq || 'Không có'}
                </p>
                {activeCourseDetail.desc && (
                  <p className="text-[#334155] leading-relaxed">
                    <strong>Nội dung tóm tắt:</strong> {activeCourseDetail.desc}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveCourseDetail(null)}
                aria-label="Đóng chi tiết học phần"
                className="p-1.5 rounded-[2px] hover:bg-surface-subhead text-brand-deep cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="px-4 py-2 bg-[#F8FAFC] border-t border-[#D8DDE2] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#475569]">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
              <span>
                Nguồn tham chiếu: <strong className="text-[#0F172A]">{selectedMajor.sourceLabel}</strong>
                {selectedMajor.moetGroupCode ? ` — ${selectedMajor.moetGroupCode}` : ''}
              </span>
            </div>
            {selectedMajor.sourceUrl && (
              <a
                href={selectedMajor.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: accentColor }}
              >
                <span>Cổng đào tạo / đề án gốc</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
