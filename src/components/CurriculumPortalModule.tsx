import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, ExternalLink, Info, Search, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import {
  getAllCurriculumInstitutions,
  getInstitutionCurriculum,
  type CurriculumCourse,
  type CurriculumMajorProgram,
} from '../services/curriculumService';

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
  const { isLightSurface, accentColor, accentDeepColor } = useTheme();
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

  // Reset or match initialMajorHint when school changes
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

  const primaryBlue = isLightSurface ? accentColor : '#0B66B2';
  const deepBlue = isLightSurface ? accentDeepColor : '#004A99';

  return (
    <section
      aria-label={`Chương trình đào tạo & Học phần - ${curriculum.schoolName}`}
      className={`rounded-xl border p-4 sm:p-6 space-y-5 ${
        isLightSurface
          ? 'bg-white border-slate-300 text-slate-900 shadow-sm'
          : 'bg-[#10141E] border-[#262B3D] text-slate-100 shadow-lg'
      }`}
    >
      {/* Centered Header */}
      <div className="text-center space-y-1.5">
        <h2
          className="text-lg sm:text-2xl font-extrabold uppercase tracking-wide font-sans"
          style={{ color: isLightSurface ? deepBlue : '#93C5FD' }}
        >
          CHƯƠNG TRÌNH ĐÀO TẠO &amp; HỌC PHẦN
        </h2>
        <p className={`text-xs sm:text-sm font-semibold ${isLightSurface ? 'text-slate-700' : 'text-slate-300'}`}>
          {curriculum.schoolName} ({curriculum.schoolCode})
        </p>
      </div>

      {/* Optional School Switcher when mounted inside Danh Mục Ngành */}
      {allowSchoolSwitch && (
        <div
          className={`p-3 rounded-lg border flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 ${
            isLightSurface ? 'bg-slate-50 border-slate-200' : 'bg-[#161B28] border-[#2B3246]'
          }`}
        >
          <div className="relative flex-1 sm:max-w-xs">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={schoolFilterText}
              onChange={(e) => setSchoolFilterText(e.target.value)}
              placeholder="Lọc nhanh trường (VD: Cần Thơ, BKA, NEU, FPT)..."
              className={`w-full pl-8 pr-3 py-1.5 rounded border text-xs ${
                isLightSurface
                  ? 'bg-white border-slate-300 text-slate-900'
                  : 'bg-[#0F131D] border-slate-700 text-white'
              }`}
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
            className={`flex-1 px-3 py-1.5 rounded border text-xs font-medium ${
              isLightSurface
                ? 'bg-white border-slate-300 text-slate-900'
                : 'bg-[#0F131D] border-slate-700 text-white'
            }`}
          >
            {filteredSchools.map((s) => (
              <option key={s.code} value={s.code}>
                [{s.code}] {s.name} ({s.city}){s.hasOfficial ? ' ★ CTĐT chính thức' : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Tầng 1: Khung trên 2 cột song song có thanh cuộn độc lập */}
      <div className="grid grid-cols-1 md:grid-cols-2 border border-slate-300 rounded-lg overflow-hidden bg-white text-slate-900 shadow-xs">
        {/* Cột trái: KHOA ĐÀO TẠO */}
        <div className="flex flex-col border-b md:border-b-0 md:border-r border-slate-300">
          <div
            className="px-3.5 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: primaryBlue }}
          >
            KHOA ĐÀO TẠO
          </div>
          <div
            data-lenis-prevent="true"
            className="h-56 overflow-y-auto divide-y divide-slate-200 overscroll-contain bg-white"
          >
            <button
              type="button"
              onClick={() => {
                setSelectedFacultyId('ALL');
                const first = curriculum.allMajors[0];
                if (first) setSelectedMajorKey(`${first.facultyId}::${first.majorCode}::${first.majorName}`);
              }}
              className={`w-full text-left px-3.5 py-2.5 text-xs transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                selectedFacultyId === 'ALL'
                  ? 'bg-[#E0EEFF] font-bold text-[#004A99]'
                  : 'bg-white hover:bg-slate-50 text-slate-800'
              }`}
            >
              <span>Tất cả các khoa</span>
              <span className="text-[11px] font-mono text-slate-500">({curriculum.allMajors.length} ngành)</span>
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
                      ? 'bg-[#E0EEFF] font-bold text-[#004A99]'
                      : 'bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <span className="leading-snug">{fac.facultyName}</span>
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">({fac.majors.length})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Cột phải: NGÀNH ĐÀO TẠO */}
        <div className="flex flex-col">
          <div
            className="px-3.5 py-2.5 text-center text-xs font-extrabold uppercase tracking-wider text-white"
            style={{ backgroundColor: primaryBlue }}
          >
            NGÀNH ĐÀO TẠO
          </div>
          <div
            data-lenis-prevent="true"
            className="h-56 overflow-y-auto divide-y divide-slate-200 overscroll-contain bg-white"
          >
            {visibleMajors.map((maj) => {
              const key = `${maj.facultyId}::${maj.majorCode}::${maj.majorName}`;
              const isSelected = selectedMajor && `${selectedMajor.facultyId}::${selectedMajor.majorCode}::${selectedMajor.majorName}` === key;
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
                      ? 'bg-[#E0EEFF] font-bold text-[#004A99]'
                      : 'bg-white hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="leading-snug truncate">{maj.majorName}</div>
                    <div className="text-[11px] text-slate-500 font-normal truncate">{maj.programType}</div>
                  </div>
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">{maj.majorCode}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tầng 2: Bảng học phần chuẩn CTU */}
      {selectedMajor && (
        <div className="border border-slate-300 rounded-lg overflow-hidden bg-white text-slate-900 shadow-xs">
          {/* Thanh tiêu đề xanh dương */}
          <div
            className="px-4 py-2.5 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-2"
            style={{ backgroundColor: primaryBlue }}
          >
            <div className="text-xs sm:text-sm font-extrabold uppercase tracking-wide leading-snug">
              {selectedMajor.facultyName} - NGÀNH {selectedMajor.majorName} - MÃ NGÀNH: {selectedMajor.majorCode}
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <span className="px-2 py-0.5 rounded bg-white/15 border border-white/30 text-[11px] font-semibold">
                {selectedMajor.sourceLabel}
              </span>
              <div className="relative">
                <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={courseSearch}
                  onChange={(e) => setCourseSearch(e.target.value)}
                  placeholder="Tìm mã / tên học phần..."
                  className="pl-6 pr-2 py-1 rounded text-[11px] bg-white text-slate-900 border border-white/40 placeholder:text-slate-500 w-44"
                />
              </div>
            </div>
          </div>

          {/* 4-column Course Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
              <thead>
                <tr className="bg-[#A8D1F7] text-[#0F172A] font-bold border-b border-slate-300">
                  <th className="py-2.5 px-3 w-14 text-center border-r border-slate-300/70">Stt</th>
                  <th className="py-2.5 px-3 w-32 border-r border-slate-300/70">Mã học phần</th>
                  <th className="py-2.5 px-3 border-r border-slate-300/70">Tên học phần</th>
                  <th className="py-2.5 px-3 w-28 text-center">Số tín chỉ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredCourses.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500 text-xs">
                      Không tìm thấy học phần khớp &ldquo;{courseSearch}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filteredCourses.map((course, idx) => {
                    const isEven = idx % 2 === 1;
                    const isSelectedCourse = activeCourseDetail?.code === course.code;
                    return (
                      <tr
                        key={`${course.code}-${idx}`}
                        className={`${isEven ? 'bg-[#F8FAFC]' : 'bg-white'} hover:bg-[#EFF6FF] transition-colors`}
                      >
                        <td className="py-2 px-3 text-center font-mono text-slate-600 border-r border-slate-200 tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-3 font-mono font-semibold text-slate-800 border-r border-slate-200 whitespace-nowrap">
                          {course.code}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-200">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveCourseDetail((prev) => (prev?.code === course.code ? null : course))
                            }
                            style={{ color: '#0B66B2' }}
                            className={`text-left font-medium hover:underline cursor-pointer inline-flex items-center gap-1.5 ${
                              isSelectedCourse ? 'underline font-bold' : ''
                            }`}
                          >
                            <span>{course.name}</span>
                            <Info className="w-3.5 h-3.5 shrink-0 opacity-75" />
                          </button>
                        </td>
                        <td className="py-2 px-3 text-center font-mono font-semibold text-slate-800 tabular-nums">
                          {course.credits}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot>
                <tr className="bg-[#EFF6FF] border-t-2 border-slate-300 text-xs font-bold text-[#0F172A]">
                  <td colSpan={2} className="py-2.5 px-3">
                    Tổng số học phần: <span className="font-mono">{filteredCourses.length}</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 font-medium">
                    Định mức toàn khóa: ~{selectedMajor.totalCreditsTarget} tín chỉ ({selectedMajor.programType})
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono text-[#004A99] tabular-nums">
                    {displayedCreditsSum} TC
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Inline quick detail drawer when clicking a course link */}
          {activeCourseDetail && (
            <div className="p-3.5 bg-[#F0F7FF] border-t border-blue-200 flex items-start justify-between gap-3 text-xs text-slate-800">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#0B66B2] text-white font-mono font-bold text-[11px]">
                    {activeCourseDetail.code}
                  </span>
                  <strong className="text-sm text-[#004A99]">{activeCourseDetail.name}</strong>
                  <span className="px-2 py-0.5 rounded bg-white border border-blue-200 font-mono text-[11px]">
                    {activeCourseDetail.credits} tín chỉ
                  </span>
                  {activeCourseDetail.semester && (
                    <span className="px-2 py-0.5 rounded bg-white border border-blue-200 font-mono text-[11px]">
                      Học kỳ {activeCourseDetail.semester}
                    </span>
                  )}
                  {activeCourseDetail.group && (
                    <span className="px-2 py-0.5 rounded bg-white border border-blue-200 text-[11px]">
                      {activeCourseDetail.group}
                    </span>
                  )}
                </div>
                <p className="text-slate-700 leading-relaxed">
                  <strong>Học phần tiên quyết:</strong> {activeCourseDetail.prereq || 'Không có'}
                </p>
                {activeCourseDetail.desc && (
                  <p className="text-slate-700 leading-relaxed">
                    <strong>Nội dung tóm tắt:</strong> {activeCourseDetail.desc}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setActiveCourseDetail(null)}
                aria-label="Đóng chi tiết học phần"
                className="p-1 rounded hover:bg-blue-100 text-slate-600 cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Source citation footer */}
          <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600">
            <div className="flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5 text-[#0B66B2] shrink-0" />
              <span>
                Nguồn tham chiếu: <strong>{selectedMajor.sourceLabel}</strong>
                {selectedMajor.moetGroupCode ? ` — ${selectedMajor.moetGroupCode}` : ''}
              </span>
            </div>
            {selectedMajor.sourceUrl && (
              <a
                href={selectedMajor.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: '#0B66B2' }}
              >
                <span>Cổng đào tạo / đề án gốc</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
