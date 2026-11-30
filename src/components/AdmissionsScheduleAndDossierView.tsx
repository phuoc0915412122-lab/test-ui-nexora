import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  MapPin,
  FileCheck2,
  Clock,
  AlertCircle,
  CheckSquare,
  Square,
  ExternalLink,
  Search,
  Sparkles,
  RotateCcw,
  Download,
  Printer,
  ShieldCheck,
  Building2,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import {
  ADMISSIONS_TIMELINE_2027,
  ADMISSIONS_TIMELINE_2026,
  getSeparateExamsByYear,
  DOSSIER_CHECKLIST_ITEMS,
  type AdmissionsSeasonYear,
  type ExamRegion,
  type MilestonePhase,
  type AdmissionsMilestone
} from '../data/admissionsSchedule2026';
import { AUDITED_INSTITUTIONS_300 } from '../data/auditedInstitutionsData';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../data/auditedMajorScoringDatabase';
import { getEnrichedPolicyByCode } from '../data/institutionPolicies300';
import {
  POLICE_INSTITUTION_CODES,
  POLICE_MAJOR_SCREENING_GUIDES,
  buildSchoolApplicationGuide
} from '../data/admissionsApplicationGuides';

const STORAGE_KEY_CHECKLIST = 'nexora_dossier_checklist_2026_v1';

/** Lấy ngày hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+7) ở định dạng YYYY-MM-DD */
function getVietnamTodayIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).format(new Date());
  } catch {
    const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
    return vnNow.toISOString().slice(0, 10);
  }
}

function parseIsoToUtcMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

function getMilestoneRealtimeBadge(milestone: AdmissionsMilestone): {
  label: string;
  badgeClass: string;
} {
  const todayIso = getVietnamTodayIso();
  if (todayIso > milestone.endDate) {
    return {
      label: 'Đã qua',
      badgeClass: 'bg-slate-800/90 text-slate-400 border-slate-700'
    };
  }
  if (todayIso >= milestone.startDate && todayIso <= milestone.endDate) {
    return {
      label: 'Đang mở',
      badgeClass: 'bg-emerald-950 text-emerald-300 border-emerald-500/50'
    };
  }
  const startMs = parseIsoToUtcMs(milestone.startDate);
  const todayMs = parseIsoToUtcMs(todayIso);
  const diffDays = Math.max(1, Math.round((startMs - todayMs) / 86_400_000));
  return {
    label: `Còn ${diffDays} ngày`,
    badgeClass: 'bg-cyan-950 text-cyan-300 border-cyan-500/40'
  };
}

function downloadTimelineIcs(year: AdmissionsSeasonYear, milestones: AdmissionsMilestone[]) {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NEXORA//Admissions Schedule//VI',
    'CALSCALE:GREGORIAN'
  ];

  for (const m of milestones) {
    const dtStart = m.startDate.replace(/-/g, '');
    const [endY, endM, endD] = m.endDate.split('-').map(Number);
    const dtEnd = new Date(Date.UTC(endY, (endM || 1) - 1, (endD || 1) + 1))
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '');
    const summary = `[Tuyển sinh ${year}] ${m.title}`.replace(/[,;]/g, ' ');
    const desc = `${m.actionRequired} | Nơi thực hiện: ${m.whereToSubmit}`.replace(/[,;\r\n]/g, ' ');
    lines.push('BEGIN:VEVENT');
    lines.push(`UID:${m.id}-${year}@nexora.edu.vn`);
    lines.push(`DTSTART;VALUE=DATE:${dtStart}`);
    lines.push(`DTEND;VALUE=DATE:${dtEnd}`);
    lines.push(`SUMMARY:${summary}`);
    lines.push(`DESCRIPTION:${desc}`);
    lines.push('END:VEVENT');
  }

  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lich-tuyen-sinh-${year}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const AdmissionsScheduleAndDossierView: React.FC = () => {
  const [activeYear, setActiveYear] = useState<AdmissionsSeasonYear>(2027);
  const [activeSection, setActiveSection] = useState<'timeline' | 'exams' | 'dossier' | 'guides'>('timeline');
  const [guideMode, setGuideMode] = useState<'police' | 'schools'>('police');
  const [selectedPoliceMajorId, setSelectedPoliceMajorId] = useState<string>('ALL');
  const [schoolGuideSearch, setSchoolGuideSearch] = useState('');
  const [schoolGuideSector, setSchoolGuideSector] = useState('ALL');
  const [visibleSchoolGuidesCount, setVisibleSchoolGuidesCount] = useState(18);
  const [expandedSchoolCode, setExpandedSchoolCode] = useState<string | null>(null);
  const [timelinePhaseFilter, setTimelinePhaseFilter] = useState<'ALL' | MilestonePhase>('ALL');
  const [examRegionFilter, setExamRegionFilter] = useState<'ALL' | ExamRegion>('ALL');
  const [examSearch, setExamSearch] = useState('');
  const [candidateGender, setCandidateGender] = useState<'ALL' | 'MALE' | 'FEMALE'>('ALL');
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_CHECKLIST);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CHECKLIST, JSON.stringify(checkedIds));
    } catch {
      // Ignore storage quota issues
    }
  }, [checkedIds]);

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeTimeline = activeYear === 2027 ? ADMISSIONS_TIMELINE_2027 : ADMISSIONS_TIMELINE_2026;

  const filteredTimeline = useMemo(() => {
    const base =
      timelinePhaseFilter === 'ALL'
        ? activeTimeline
        : activeTimeline.filter((m) => m.phase === timelinePhaseFilter);
    return [...base].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [activeTimeline, timelinePhaseFilter]);

  const filteredExams = useMemo(() => {
    const q = examSearch.trim().toLowerCase();
    return getSeparateExamsByYear(activeYear).filter((exam) => {
      const matchRegion =
        examRegionFilter === 'ALL' ||
        exam.regions.includes(examRegionFilter) ||
        exam.regions.includes('TOAN_QUOC');
      if (!matchRegion) return false;
      if (!q) return true;
      return (
        exam.code.toLowerCase().includes(q) ||
        exam.name.toLowerCase().includes(q) ||
        exam.organizer.toLowerCase().includes(q) ||
        exam.rounds.some((r) => r.locations.toLowerCase().includes(q))
      );
    });
  }, [activeYear, examRegionFilter, examSearch]);

  const visibleDossierItems = useMemo(() => {
    return DOSSIER_CHECKLIST_ITEMS.filter((item) => {
      if (candidateGender === 'FEMALE' && item.genderScope === 'MALE_ONLY') return false;
      return true;
    });
  }, [candidateGender]);

  const dossierGroups = useMemo(() => {
    const groups: { key: string; label: string; items: typeof DOSSIER_CHECKLIST_ITEMS }[] = [];
    for (const item of visibleDossierItems) {
      let existing = groups.find((g) => g.key === item.group);
      if (!existing) {
        existing = { key: item.group, label: item.groupLabel, items: [] };
        groups.push(existing);
      }
      existing.items.push(item);
    }
    return groups;
  }, [visibleDossierItems]);

  const checkedVisibleCount = visibleDossierItems.filter((i) => checkedIds.includes(i.id)).length;
  const progressPct =
    visibleDossierItems.length > 0
      ? Math.round((checkedVisibleCount / visibleDossierItems.length) * 100)
      : 0;

  const nonPoliceSchools = useMemo(
    () => AUDITED_INSTITUTIONS_300.filter((u) => !POLICE_INSTITUTION_CODES.has(u.code)),
    []
  );

  const filteredGuideSchools = useMemo(() => {
    const q = schoolGuideSearch.trim().toLowerCase();
    return nonPoliceSchools.filter((u) => {
      const matchSector = schoolGuideSector === 'ALL' || u.primary_sector === schoolGuideSector;
      if (!matchSector) return false;
      if (!q) return true;
      return (
        u.code.toLowerCase().includes(q) ||
        u.official_name.toLowerCase().includes(q) ||
        u.verified_province_city.toLowerCase().includes(q)
      );
    });
  }, [nonPoliceSchools, schoolGuideSearch, schoolGuideSector]);

  const filteredPoliceGuides = useMemo(
    () =>
      selectedPoliceMajorId === 'ALL'
        ? POLICE_MAJOR_SCREENING_GUIDES
        : POLICE_MAJOR_SCREENING_GUIDES.filter((g) => g.id === selectedPoliceMajorId),
    [selectedPoliceMajorId]
  );

  const recordsBySchoolMap = useMemo(() => {
    const map = new Map<string, typeof AUDITED_MAJOR_METHOD_SCORING_DB>();
    for (const r of AUDITED_MAJOR_METHOD_SCORING_DB) {
      let arr = map.get(r.institution_code);
      if (!arr) {
        arr = [];
        map.set(r.institution_code, arr);
      }
      arr.push(r);
    }
    return map;
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 space-y-6 text-slate-100">
      {/* Header */}
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0F172A] via-[#0B111E] to-[#080B12] p-5 sm:p-7 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                CẨM NANG MỐC THỜI GIAN, HỒ SƠ &amp; LỊCH THI RIÊNG
              </span>
              {/* Season Switcher */}
              <div className="inline-flex items-center rounded-full bg-[#121723] border border-slate-700 p-0.5 text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setActiveYear(2027)}
                  className={`px-2.5 py-0.5 rounded-full font-bold transition-colors cursor-pointer ${
                    activeYear === 2027 ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Mùa 2027 (Hiện hành)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveYear(2026)}
                  className={`px-2.5 py-0.5 rounded-full font-bold transition-colors cursor-pointer ${
                    activeYear === 2026 ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Lưu trữ 2026
                </button>
              </div>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Lịch Tuyển Sinh {activeYear}, Hồ Sơ &amp; Kỳ Thi ĐGNL / V-SAT
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-3xl">
              Theo dõi mốc nộp hồ sơ Bộ GD&amp;ĐT (Thông tư 06/2026/TT-BGDĐT — tối đa 15 NV, Sư phạm xét NV 1–5), checklist giấy tờ cá nhân hóa và lịch + địa điểm 7 kỳ thi riêng (V-ACT, HSA, TSA, V-SAT, SPT, H-SCA, Bộ Công An).
            </p>
          </div>
          <div className="rounded-2xl bg-[#12192B] border border-emerald-500/40 px-4 py-3 text-right shrink-0">
            <span className="text-[11px] font-mono text-emerald-400 uppercase block">Tiến độ hồ sơ</span>
            <span className="text-xl font-extrabold text-white font-mono">
              {checkedVisibleCount}/{visibleDossierItems.length} mục ({progressPct}%)
            </span>
          </div>
        </div>

        {/* 3 Sub-tabs */}
        <div className="flex flex-wrap gap-2 pt-1 print:hidden">
          <button
            type="button"
            onClick={() => setActiveSection('timeline')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSection === 'timeline'
                ? 'bg-blue-600 text-white border-blue-400 shadow-lg shadow-blue-900/30'
                : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>1. Lịch Tuyển Sinh &amp; Nộp Hồ Sơ ({activeTimeline.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('exams')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSection === 'exams'
                ? 'bg-cyan-600 text-white border-cyan-400 shadow-lg shadow-cyan-900/30'
                : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" />
            <span>2. Lịch &amp; Địa Điểm Thi ĐGNL / V-SAT ({getSeparateExamsByYear(activeYear).length} kỳ thi)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('dossier')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSection === 'dossier'
                ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg shadow-emerald-900/30'
                : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <FileCheck2 className="w-4 h-4" />
            <span>3. Checklist Hồ Sơ ({checkedVisibleCount}/{visibleDossierItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSection('guides')}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
              activeSection === 'guides'
                ? 'bg-rose-600 text-white border-rose-400 shadow-lg shadow-rose-900/30'
                : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>4. Sơ tuyển Công an &amp; Nộp hồ sơ từng trường</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: TIMELINE */}
      {activeSection === 'timeline' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'ALL', label: `Tất cả mốc ${activeYear}` },
                  { id: 'TRUOC_THI', label: 'Trước kỳ thi THPT' },
                  { id: 'THI_VA_CHO_DIEM', label: 'Kỳ thi THPT & Chờ điểm' },
                  { id: 'SAU_CO_DIEM', label: 'Sau có điểm thi' },
                  { id: 'NHAP_HOC', label: 'Lọc ảo & Nhập học' }
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setTimelinePhaseFilter(f.id)}
                  className={`px-3 py-1.5 rounded-full font-mono font-bold border transition-colors cursor-pointer ${
                    timelinePhaseFilter === f.id
                      ? 'bg-blue-950 text-blue-300 border-blue-400/60'
                      : 'bg-[#121723] text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs text-red-300 font-mono">
                Đánh dấu đỏ = mốc bắt buộc không được trễ hạn
              </span>
              <button
                type="button"
                onClick={() => downloadTimelineIcs(activeYear, filteredTimeline)}
                className="px-3 py-1.5 rounded-xl bg-[#121723] hover:bg-slate-800 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Xuất lịch (.ics)</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredTimeline.map((m) => {
              const status = getMilestoneRealtimeBadge(m);
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border p-4 sm:p-5 transition-colors ${
                    m.isCritical
                      ? 'bg-[#1A1118] border-red-500/50'
                      : 'bg-[#111622] border-slate-800'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-blue-950 text-blue-300 border border-blue-500/40 text-xs font-mono font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {m.dateRange}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[11px] font-mono">
                        {m.phaseLabel}
                      </span>
                      {m.deadlineNote && (
                        <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-500/50 text-[11px] font-mono font-bold flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {m.deadlineNote}
                        </span>
                      )}
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${status.badgeClass}`}>
                      {status.label}
                    </span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-white">{m.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                    <strong className="text-emerald-300">Việc cần làm:</strong> {m.actionRequired}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    <strong className="text-cyan-300">Nơi nộp / thực hiện:</strong> {m.whereToSubmit}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 2: EXAMS */}
      {activeSection === 'exams' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5 text-xs">
              {(
                [
                  { id: 'ALL', label: 'Tất cả khu vực' },
                  { id: 'BAC', label: 'Miền Bắc' },
                  { id: 'TRUNG', label: 'Miền Trung – Tây Nguyên' },
                  { id: 'NAM', label: 'Miền Nam' }
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setExamRegionFilter(r.id)}
                  className={`px-3 py-1.5 rounded-full font-mono font-bold border transition-colors cursor-pointer ${
                    examRegionFilter === r.id
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-400/60'
                      : 'bg-[#121723] text-slate-400 border-slate-700 hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={examSearch}
                onChange={(e) => setExamSearch(e.target.value)}
                placeholder="Tìm kỳ thi hoặc tỉnh/thành (VD: Cần Thơ)"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#121723] border border-slate-700 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredExams.map((exam) => (
              <div
                key={exam.id}
                className="rounded-2xl border border-slate-800 bg-[#121723] p-4 sm:p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold">
                        {exam.code}
                      </span>
                      <span className="text-xs text-slate-400 font-mono">{exam.regionLabel}</span>
                    </div>
                    <h3 className="text-lg font-bold text-white mt-1">{exam.name}</h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Đơn vị tổ chức: <strong className="text-white">{exam.organizer}</strong> · {exam.formatAndScale}
                    </p>
                  </div>
                  <a
                    href={exam.officialPortal}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-lg bg-blue-950/70 hover:bg-blue-600 border border-blue-500/40 text-xs font-bold text-blue-200 hover:text-white flex items-center gap-1.5 transition-colors shrink-0"
                  >
                    <span>Cổng đăng ký</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                {exam.portalLinks && exam.portalLinks.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="text-slate-400 font-mono mr-1">Cổng thi các trường thành viên:</span>
                    {exam.portalLinks.map((pl) => (
                      <a
                        key={pl.url}
                        href={pl.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-700 border border-cyan-500/30 text-cyan-200 hover:text-white inline-flex items-center gap-1 transition-colors"
                      >
                        <span>{pl.label}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full table-fixed min-w-[680px] text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-mono text-xs">
                        <th className="py-2 pr-3 w-[14%]">Đợt thi</th>
                        <th className="py-2 px-3 w-[20%]">Thời gian đăng ký</th>
                        <th className="py-2 px-3 w-[20%]">Ngày thi</th>
                        <th className="py-2 px-3 w-[20%]">Công bố điểm</th>
                        <th className="py-2 pl-3 w-[26%]">Địa điểm / Cụm thi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {exam.rounds.map((r, i) => (
                        <tr key={i} className="align-top">
                          <td className="py-2.5 pr-3 font-bold text-cyan-300 whitespace-normal break-words">{r.roundName}</td>
                          <td className="py-2.5 px-3 text-slate-200 whitespace-normal break-words">{r.registerWindow}</td>
                          <td className="py-2.5 px-3 font-bold text-emerald-300 whitespace-normal break-words">{r.examDate}</td>
                          <td className="py-2.5 px-3 text-slate-300 whitespace-normal break-words">{r.resultDate}</td>
                          <td className="py-2.5 pl-3 text-slate-300 text-xs leading-relaxed whitespace-normal break-words">{r.locations}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <p className="text-xs text-amber-300/95 bg-amber-950/20 border border-amber-500/20 rounded-xl px-3 py-2">
                  <strong>💡 Lưu ý:</strong> {exam.keyTips}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 3: DOSSIER CHECKLIST */}
      {activeSection === 'dossier' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#121723] border border-slate-800 p-4">
            <div className="space-y-1 flex-1 min-w-[220px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-emerald-300 font-bold">
                  Đã chuẩn bị: {checkedVisibleCount} / {visibleDossierItems.length} giấy tờ
                </span>
                <span className="text-white font-bold">{progressPct}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="inline-flex items-center rounded-xl bg-[#0A0E17] border border-slate-700 p-0.5 text-xs font-mono">
                {(
                  [
                    { id: 'ALL', label: 'Tất cả' },
                    { id: 'FEMALE', label: 'Thí sinh Nữ' },
                    { id: 'MALE', label: 'Thí sinh Nam' }
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setCandidateGender(g.id)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      candidateGender === g.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => typeof window !== 'undefined' && window.print()}
                className="px-3 py-1.5 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>In / Lưu PDF</span>
              </button>

              {checkedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Đặt lại</span>
                </button>
              )}
            </div>
          </div>

          {dossierGroups.map((grp) => (
            <div key={grp.key} className="rounded-2xl border border-slate-800 bg-[#121723] overflow-hidden">
              <div className="px-4 py-3 bg-[#182032] border-b border-slate-700 font-bold text-sm text-cyan-300">
                {grp.label}
              </div>
              <div className="divide-y divide-slate-800/70">
                {grp.items.map((item) => {
                  const isChecked = checkedIds.includes(item.id);
                  const resolvedTitle = item.titleTemplate.replace(/\{year\}/g, String(activeYear));
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleCheck(item.id)}
                      className="w-full text-left px-4 py-3.5 flex items-start gap-3 hover:bg-slate-800/30 transition-colors cursor-pointer"
                    >
                      <div className="mt-0.5 shrink-0">
                        {isChecked ? (
                          <CheckSquare className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-500" />
                        )}
                      </div>
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-sm font-bold ${isChecked ? 'line-through text-slate-400' : 'text-white'}`}>
                            {resolvedTitle}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/30 text-[10px] font-mono font-bold">
                            {item.requirementType}
                          </span>
                          {item.genderScope === 'MALE_ONLY' && (
                            <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 text-[10px] font-mono font-bold">
                              Chỉ áp dụng thí sinh nam
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-300">
                          <strong className="text-slate-400">Đối tượng:</strong> {item.whoNeedsIt} ·{' '}
                          <strong className="text-amber-300">Lưu ý:</strong> {item.note}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </section>
      )}

      {/* SECTION 4: SƠ TUYỂN CÔNG AN THEO NGÀNH & HƯỚNG DẪN NỘP HỒ SƠ TỪNG TRƯỜNG */}
      {activeSection === 'guides' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setGuideMode('police')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                guideMode === 'police'
                  ? 'bg-rose-600 text-white border-rose-400 shadow-md shadow-rose-900/30'
                  : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Các vòng Sơ tuyển Công an theo từng ngành ({POLICE_MAJOR_SCREENING_GUIDES.length} nhóm ngành · 9 trường)</span>
            </button>

            <button
              type="button"
              onClick={() => setGuideMode('schools')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 border transition-colors cursor-pointer ${
                guideMode === 'schools'
                  ? 'bg-cyan-600 text-white border-cyan-400 shadow-md shadow-cyan-900/30'
                  : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Hướng dẫn Nộp hồ sơ từng trường ({nonPoliceSchools.length} trường)</span>
            </button>
          </div>

          {guideMode === 'police' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#121723] border border-rose-500/35 p-4 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-white">
                    Quy định Sơ tuyển Công an Nhân dân (Thông tư 62/2023/TT-BCA &amp; Bài thi Đánh giá Bộ Công an)
                  </strong>
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-950 text-rose-300 border border-rose-500/40 font-mono text-[11px] font-bold">
                    Bắt buộc qua sơ tuyển tại Công an xã/phường trước khi xét NV1
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Mọi thí sinh dự tuyển vào các Học viện, Trường ĐH CAND (trừ hệ dân sự ĐH PCCC) đều phải hoàn tất đủ 5 vòng: (1) Thẩm tra lý lịch chính trị 3 đời, (2) Kiểm tra học lực &amp; hạnh kiểm THPT, (3) Khám sức khỏe Loại 1–2 theo TT 62/2023, (4) Kiểm tra thể lực (Nam chọn 2/4 môn: chạy 100m, bật xa, xà đơn/chống đẩy, chạy 1.500m; Nữ chọn 2/3 môn: chạy 100m, bật xa, chạy 800m), và (5) Dự thi Bài thi Đánh giá Bộ Công an (CA1–CA4, 180 phút, 100đ).
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedPoliceMajorId('ALL')}
                    className={`px-3 py-1 rounded-full font-mono font-bold border text-[11px] cursor-pointer ${
                      selectedPoliceMajorId === 'ALL'
                        ? 'bg-rose-600 text-white border-rose-400'
                        : 'bg-[#0A0E17] text-slate-300 border-slate-700 hover:text-white'
                    }`}
                  >
                    Tất cả 8 nhóm ngành
                  </button>
                  {POLICE_MAJOR_SCREENING_GUIDES.map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setSelectedPoliceMajorId(g.id)}
                      className={`px-3 py-1 rounded-full font-mono font-bold border text-[11px] cursor-pointer ${
                        selectedPoliceMajorId === g.id
                          ? 'bg-rose-600 text-white border-rose-400'
                          : 'bg-[#0A0E17] text-slate-300 border-slate-700 hover:text-white'
                      }`}
                    >
                      {g.majorGroupTitle.replace(/^Nhóm ngành /, '')}
                    </button>
                  ))}
                </div>
              </div>

              {filteredPoliceGuides.map((guide) => (
                <div
                  key={guide.id}
                  className="rounded-2xl border border-rose-500/30 bg-[#121723] p-4 sm:p-5 space-y-3 text-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-extrabold text-white">{guide.majorGroupTitle}</h3>
                        {guide.schoolCodes.map((sc) => (
                          <span
                            key={sc}
                            className="px-2 py-0.5 rounded bg-rose-950/70 border border-rose-500/40 font-mono text-[11px] font-bold text-rose-200"
                          >
                            {sc}
                          </span>
                        ))}
                      </div>
                      <p className="text-slate-300">
                        <strong className="text-slate-400">Trường đào tạo:</strong> {guide.schoolNames.join(' · ')}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
                      <span className="px-2.5 py-1 rounded-lg bg-blue-950/60 border border-blue-500/30 text-blue-300">
                        Tổ hợp: {guide.examCombinations.join(', ')}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300">
                        Mã bài Bộ CA: {guide.bcaExamCodes}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-2.5">
                    {guide.rounds.map((r) => (
                      <div key={r.stepNumber} className="rounded-xl bg-[#0A0E17] border border-slate-800 p-3 space-y-1.5">
                        <div className="font-bold text-cyan-300 leading-snug">{r.title}</div>
                        <div className="text-[11px] font-mono text-amber-300">{r.timing}</div>
                        <div className="text-[11px] text-slate-400 leading-snug">{r.location}</div>
                        <ul className="space-y-1 pt-1 text-[11px] text-slate-200 list-disc pl-4 leading-snug">
                          {r.requirements.map((req, idx) => (
                            <li key={idx}>{req}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs text-slate-200 bg-rose-950/20 border border-rose-500/25 rounded-xl px-3.5 py-2.5">
                    <strong className="text-rose-300">Đặc thù ngành: </strong>
                    {guide.majorSpecificNote}
                  </p>
                  {guide.civilTrackNote && (
                    <p className="text-xs text-amber-200 bg-amber-950/20 border border-amber-500/30 rounded-xl px-3.5 py-2.5">
                      {guide.civilTrackNote}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {guideMode === 'schools' && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#121723] border border-slate-800 p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="relative flex-1 w-full">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={schoolGuideSearch}
                    onChange={(e) => {
                      setSchoolGuideSearch(e.target.value);
                      setVisibleSchoolGuidesCount(18);
                    }}
                    placeholder="Tìm hướng dẫn nộp hồ sơ theo mã trường (BKA, KHA, QSB, YHB...), tên trường, tỉnh/TP..."
                    className="w-full rounded-xl bg-[#0A0E17] border border-slate-700 pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
                <select
                  value={schoolGuideSector}
                  onChange={(e) => {
                    setSchoolGuideSector(e.target.value);
                    setVisibleSchoolGuidesCount(18);
                  }}
                  aria-label="Lọc theo khối trường"
                  className="rounded-xl bg-[#0A0E17] border border-slate-700 px-3 py-2 text-xs text-white w-full sm:w-auto"
                >
                  <option value="ALL">Tất cả khối trường ({nonPoliceSchools.length})</option>
                  <option value="CNTT_BAN_DAN_AI">CNTT - Bán dẫn - AI</option>
                  <option value="KY_THUAT_CONG_NGHE">Kỹ thuật - Công nghệ</option>
                  <option value="KINH_TE_QUAN_TRI">Kinh tế - Quản trị</option>
                  <option value="Y_DUOC_SUC_KHOE">Y Dược - Sức khỏe</option>
                  <option value="SU_PHAM_GIAO_DUC">Sư phạm - Giáo dục</option>
                  <option value="LUAT_HANH_CHINH">Luật - Hành chính</option>
                  <option value="CONG_AN_QUAN_DOI">Quân đội - Quốc phòng (Sơ tuyển)</option>
                  <option value="KIEN_TRUC_NGHE_THUAT_TDTT">Kiến trúc - Nghệ thuật - TDTT</option>
                </select>
                <span className="text-xs font-mono text-slate-300 shrink-0">
                  {filteredGuideSchools.length} trường
                </span>
              </div>

              <div className="space-y-3">
                {filteredGuideSchools.slice(0, visibleSchoolGuidesCount).map((inst) => {
                  const guide = buildSchoolApplicationGuide(
                    inst,
                    recordsBySchoolMap.get(inst.code) || [],
                    getEnrichedPolicyByCode(inst.code)
                  );
                  const isExpanded = expandedSchoolCode === inst.code;
                  return (
                    <div
                      key={inst.code}
                      className="rounded-2xl border border-slate-800 bg-[#121723] p-4 space-y-3 text-xs"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/40 font-mono font-bold text-blue-300">
                              {guide.schoolCode}
                            </span>
                            <h3 className="text-sm sm:text-base font-bold text-white">{guide.schoolName}</h3>
                            <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-[11px] font-mono text-emerald-300">
                              {guide.specialSectorTag}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400">
                            {guide.province}
                            {guide.methodsSummary.length > 0 ? ` · Phương thức: ${guide.methodsSummary.join(' | ')}` : ''}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <a
                            href={guide.officialPortalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-[#0A0E17] hover:bg-slate-800 border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300 inline-flex items-center gap-1.5"
                          >
                            <span>Cổng TS chính thức</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setExpandedSchoolCode(isExpanded ? null : inst.code)}
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white inline-flex items-center gap-1 cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                            <span>{isExpanded ? 'Thu gọn' : 'Xem chi tiết hồ sơ'}</span>
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        {guide.steps.map((st) => (
                          <div key={st.order} className="rounded-xl bg-[#0A0E17] border border-slate-800 p-2.5 space-y-1">
                            <div className="font-bold text-cyan-300 leading-snug">{st.title}</div>
                            <div className="text-[10px] font-mono text-emerald-300 break-all">{st.channel}</div>
                            <p className="text-[11px] text-slate-300 leading-snug">{st.details}</p>
                          </div>
                        ))}
                      </div>

                      {isExpanded && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                          <div className="rounded-xl bg-[#0A0E17] border border-slate-800 p-3 space-y-1.5">
                            <strong className="text-amber-300 font-mono block">Hồ sơ cần chuẩn bị</strong>
                            <ul className="list-disc pl-4 space-y-1 text-slate-200">
                              {guide.requiredDocuments.map((d, i) => (
                                <li key={i}>{d}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="rounded-xl bg-[#0A0E17] border border-slate-800 p-3 space-y-1.5">
                            <strong className="text-emerald-300 font-mono block">Lưu ý quan trọng khi nộp</strong>
                            <ul className="list-disc pl-4 space-y-1 text-slate-200">
                              {guide.importantNotes.map((n, i) => (
                                <li key={i}>{n}</li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {filteredGuideSchools.length > visibleSchoolGuidesCount && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleSchoolGuidesCount((c) => c + 18)}
                    className="px-5 py-2.5 rounded-xl bg-[#121723] hover:bg-slate-800 border border-cyan-500/40 text-xs font-mono font-bold text-cyan-300 cursor-pointer"
                  >
                    Xem thêm trường ({Math.min(visibleSchoolGuidesCount, filteredGuideSchools.length)} / {filteredGuideSchools.length}) →
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
