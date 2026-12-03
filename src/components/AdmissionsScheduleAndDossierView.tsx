import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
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
  ChevronUp,
  BookOpen,
  DollarSign,
  Info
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
  const [expandedMilestoneIds, setExpandedMilestoneIds] = useState<Record<string, boolean>>({});
  const [expandedExamIds, setExpandedExamIds] = useState<Record<string, boolean>>({});
  const [expandedChecklistIds, setExpandedChecklistIds] = useState<Record<string, boolean>>({});
  const [showHeaderInfo, setShowHeaderInfo] = useState(false);
  const [examRegionFilter, setExamRegionFilter] = useState<'ALL' | ExamRegion>('ALL');
  const [examCategoryFilter, setExamCategoryFilter] = useState<'ALL' | 'SEPARATE_EXAM' | 'CERTIFICATE'>('ALL');

  const toggleMilestoneDetail = (id: string) => {
    setExpandedMilestoneIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleExamDetail = (id: string) => {
    setExpandedExamIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };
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
      const matchCat = examCategoryFilter === 'ALL' || exam.examCategory === examCategoryFilter;
      if (!matchCat) return false;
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
  }, [activeYear, examCategoryFilter, examRegionFilter, examSearch]);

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
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-[#0F172A] via-[#0B111E] to-[#080B12] p-4 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-start gap-2 min-w-0 flex-1">
            <h1 className="text-lg sm:text-2xl font-extrabold text-white tracking-tight leading-snug break-words">
              Lịch Tuyển Sinh {activeYear}, Hồ Sơ &amp; Kỳ Thi Riêng
            </h1>
            <button
              type="button"
              onClick={() => setShowHeaderInfo((prev) => !prev)}
              aria-expanded={showHeaderInfo}
              aria-label="Xem hướng dẫn Thông tư 06/2026 & phạm vi dữ liệu"
              title="Xem hướng dẫn Thông tư 06/2026 & phạm vi dữ liệu"
              className={`min-w-[36px] min-h-[36px] sm:w-8 sm:h-8 rounded-full border inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                showHeaderInfo
                  ? 'bg-cyan-600 text-white border-cyan-400'
                  : 'bg-[#12192B] text-cyan-300 border-slate-700 hover:border-cyan-500/60'
              }`}
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Season Switcher */}
            <div className="inline-flex items-center rounded-full bg-[#121723] border border-slate-700 p-0.5 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setActiveYear(2027)}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-colors cursor-pointer ${
                  activeYear === 2027 ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Mùa 2027
              </button>
              <button
                type="button"
                onClick={() => setActiveYear(2026)}
                className={`px-2.5 py-0.5 rounded-full font-bold transition-colors cursor-pointer ${
                  activeYear === 2026 ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                2026
              </button>
            </div>

            <button
              type="button"
              onClick={() => setActiveSection('dossier')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#12192B] border border-emerald-500/40 px-3 py-1 text-[11px] font-mono font-bold text-white hover:border-emerald-400 transition-colors cursor-pointer"
            >
              <span className="text-emerald-400 uppercase">Hồ sơ</span>
              <span>{checkedVisibleCount}/{visibleDossierItems.length} mục ({progressPct}%)</span>
            </button>
          </div>
        </div>

        <div className="nx-accordion-grid" data-open={showHeaderInfo ? 'true' : 'false'}>
          <div className="nx-accordion-inner">
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed pt-1 border-t border-slate-800/80">
              Theo dõi mốc nộp hồ sơ Bộ GD&amp;ĐT (Thông tư 06/2026/TT-BGDĐT — tối đa 15 NV, Sư phạm xét NV 1–5), checklist giấy tờ cá nhân hóa và lịch + địa điểm 10 kỳ thi riêng &amp; 4 nhóm chứng chỉ quốc tế (V-ACT, HSA, TSA, V-SAT, SPT, SP2E, H-SCA, Năng khiếu, Quân đội, Công An, IELTS/SAT/TOEFL/VSTEP).
            </p>
          </div>
        </div>

        {/* 4 Sub-tabs — single-row scrollable rail with >= 44px touch targets */}
        <div className="flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pt-0.5 pb-1 -mx-1 px-1 print:hidden">
          {[
            { id: 'timeline' as const, label: `1. Lịch & Hồ sơ (${activeTimeline.length})`, icon: Calendar, activeBg: 'bg-blue-600 border-blue-400' },
            { id: 'exams' as const, label: `2. Kỳ thi riêng (${getSeparateExamsByYear(activeYear).length})`, icon: MapPin, activeBg: 'bg-cyan-600 border-cyan-400' },
            { id: 'dossier' as const, label: `3. Checklist (${checkedVisibleCount}/${visibleDossierItems.length})`, icon: FileCheck2, activeBg: 'bg-emerald-600 border-emerald-400' },
            { id: 'guides' as const, label: '4. Sơ tuyển & Trường', icon: ShieldCheck, activeBg: 'bg-rose-600 border-rose-400' }
          ].map((tab) => {
            const TabIcon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSection(tab.id)}
                className={`relative shrink-0 whitespace-nowrap min-h-[44px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 border transition-colors cursor-pointer ${
                  isActive
                    ? 'text-white border-transparent'
                    : 'bg-[#121723] text-slate-300 border-slate-700 hover:text-white'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="schedule-tab-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-xl border shadow-lg ${tab.activeBg}`}
                  />
                )}
                <TabIcon className="w-4 h-4 relative z-10 shrink-0" />
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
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
                Đánh dấu đỏ = mốc bắt buộc không được trễ hạn · Bấm từng mốc để xem chi tiết &amp; link đăng ký
              </span>
              <button
                type="button"
                onClick={() => {
                  const allOpen = filteredTimeline.every((m) => expandedMilestoneIds[m.id]);
                  const next: Record<string, boolean> = {};
                  for (const m of filteredTimeline) next[m.id] = !allOpen;
                  setExpandedMilestoneIds(next);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#121723] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
              >
                {filteredTimeline.every((m) => expandedMilestoneIds[m.id]) ? 'Thu gọn tất cả ▲' : 'Mở tất cả chi tiết ▼'}
              </button>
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
              const isExpanded = Boolean(expandedMilestoneIds[m.id]);
              return (
                <div
                  key={m.id}
                  className={`rounded-2xl border transition-colors ${
                    m.isCritical
                      ? 'bg-[#1A1118] border-red-500/50'
                      : 'bg-[#111622] border-slate-800'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleMilestoneDetail(m.id)}
                    aria-expanded={isExpanded}
                    className="w-full text-left p-4 sm:p-5 cursor-pointer hover:bg-white/[0.02] transition-colors rounded-2xl"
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
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${status.badgeClass}`}>
                          {status.label}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-950/70 border border-blue-500/40 text-xs font-semibold text-blue-200">
                          <span>{isExpanded ? 'Thu gọn' : 'Xem chi tiết & Link'}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-white">{m.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-200 mt-1.5 leading-relaxed">
                      <strong className="text-emerald-300">Việc cần làm:</strong> {m.actionRequired}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      <strong className="text-cyan-300">Nơi nộp / thực hiện:</strong> {m.whereToSubmit}
                    </p>
                  </button>

                  {m.detail && (
                    <div className="nx-accordion-grid" data-open={isExpanded ? 'true' : 'false'}>
                      <div className="nx-accordion-inner">
                        <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-slate-800/80 space-y-3.5 bg-[#0C101A]/75 rounded-b-2xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 uppercase">
                            <Info className="w-3.5 h-3.5" />
                            <span>Kỳ thi / Sự kiện này là gì?</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{m.detail.whatIsIt}</p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 uppercase">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Thi / Nộp ở đâu chi tiết?</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{m.detail.whereDetailed}</p>
                          {m.detail.feeOrNote && (
                            <p className="text-xs text-emerald-300 pt-1 border-t border-slate-800/80 flex items-start gap-1.5">
                              <DollarSign className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{m.detail.feeOrNote}</span>
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-300 uppercase">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Thi / Thực hiện thế nào?</span>
                        </div>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5 leading-relaxed">
                          {m.detail.howItWorks.map((step, sIdx) => (
                            <li key={sIdx}>{step}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {m.detail.registerLinks.map((lk) => (
                          <a
                            key={`reg-${m.id}-${lk.url}-${lk.label}`}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                        {m.detail.infoLinks.map((lk) => (
                          <a
                            key={`info-${m.id}-${lk.url}-${lk.label}`}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#12192B] hover:bg-slate-800 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>
                    </div>
                      </div>
                    </div>
                  )}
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
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex flex-wrap gap-1.5 mr-2 pr-2 border-r border-slate-700/80">
                {(
                  [
                    { id: 'ALL', label: 'Tất cả (14)' },
                    { id: 'SEPARATE_EXAM', label: 'Kỳ thi riêng (10)' },
                    { id: 'CERTIFICATE', label: 'Chứng chỉ quốc tế (4)' }
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setExamCategoryFilter(cat.id)}
                    className={`px-3 py-1.5 rounded-full font-mono font-bold border transition-colors cursor-pointer ${
                      examCategoryFilter === cat.id
                        ? 'bg-emerald-950 text-emerald-300 border-emerald-400/60'
                        : 'bg-[#121723] text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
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

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => {
                  const allOpen = filteredExams.every((ex) => expandedExamIds[ex.id]);
                  const next: Record<string, boolean> = {};
                  for (const ex of filteredExams) next[ex.id] = !allOpen;
                  setExpandedExamIds(next);
                }}
                className="px-3 py-2 rounded-xl bg-[#121723] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer shrink-0"
              >
                {filteredExams.every((ex) => expandedExamIds[ex.id]) ? 'Thu gọn tất cả ▲' : 'Mở tất cả chi tiết ▼'}
              </button>
              <div className="relative flex-1 sm:w-72">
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
          </div>

          <div className="space-y-4">
            {filteredExams.map((exam) => {
              const isExpanded = Boolean(expandedExamIds[exam.id]);
              return (
                <div
                  key={exam.id}
                  className="rounded-2xl border border-slate-800 bg-[#121723] transition-colors overflow-hidden"
                >
                  <div className="p-4 sm:p-5 flex flex-wrap items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => toggleExamDetail(exam.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 min-w-[240px] text-left cursor-pointer group"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-cyan-950 text-cyan-300 border border-cyan-500/40 text-xs font-mono font-bold">
                          {exam.code}
                        </span>
                        <span className="text-xs text-slate-400 font-mono">{exam.regionLabel}</span>
                        <span className="text-xs text-emerald-300 font-mono font-semibold">
                          · {exam.rounds.length} đợt thi
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white mt-1.5 group-hover:text-cyan-300 transition-colors">
                        {exam.name}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5">
                        Đơn vị tổ chức: <strong className="text-white">{exam.organizer}</strong> · {exam.formatAndScale}
                      </p>
                      <p className="text-xs text-blue-300 mt-1.5 font-semibold inline-flex items-center gap-1">
                        <span>
                          {isExpanded
                            ? 'Thu gọn chi tiết kỳ thi ▲'
                            : 'Bấm để xem chi tiết: là gì · cấu trúc đề & cách thi · lệ phí · điểm thi cụ thể ▼'}
                        </span>
                      </p>
                    </button>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={exam.officialPortal}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
                      >
                        <span>Cổng đăng ký</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => toggleExamDetail(exam.id)}
                        aria-expanded={isExpanded}
                        className="min-h-[38px] px-3 py-1.5 rounded-lg bg-[#0D1320] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>{isExpanded ? 'Thu gọn' : 'Chi tiết'}</span>
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="nx-accordion-grid" data-open={isExpanded ? 'true' : 'false'}>
                    <div className="nx-accordion-inner">
                      <div className="px-4 sm:px-5 pb-5 pt-4 border-t border-slate-800 bg-[#0B0F1A]/85 space-y-4">
                      {/* Kỳ thi này là gì & Lệ phí */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 uppercase">
                            <Info className="w-3.5 h-3.5" />
                            <span>Kỳ thi này là gì?</span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{exam.whatIsIt}</p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-300 uppercase">
                            <DollarSign className="w-3.5 h-3.5" />
                            <span>Lệ phí dự thi</span>
                          </div>
                          <p className="text-xs sm:text-sm text-emerald-200 leading-relaxed font-medium">{exam.feeInfo}</p>
                        </div>
                      </div>

                      {/* Thi thế nào (Cấu trúc đề & Hình thức) */}
                      <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-300 uppercase">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Thi thế nào? (Hình thức &amp; Cấu trúc bài thi)</span>
                        </div>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5 leading-relaxed">
                          {exam.howToTake.map((line, hIdx) => (
                            <li key={hIdx}>{line}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Thi ở đâu chi tiết */}
                      <div className="rounded-xl border border-slate-800 bg-[#111726] p-3.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-blue-300 uppercase">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Thi ở đâu chi tiết? (Điểm thi &amp; Cụm thi)</span>
                        </div>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-200 list-disc pl-5 leading-relaxed">
                          {exam.detailedVenues.map((v, vIdx) => (
                            <li key={vIdx}>{v}</li>
                          ))}
                        </ul>
                      </div>

                      {/* Đường dẫn đăng ký & Tìm hiểu thông tin */}
                      <div className="flex flex-wrap items-center gap-2">
                        {exam.registerLinks.map((lk) => (
                          <a
                            key={`ex-reg-${exam.id}-${lk.url}`}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                        {exam.infoLinks.map((lk) => (
                          <a
                            key={`ex-info-${exam.id}-${lk.url}`}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="min-h-[36px] px-3 py-1.5 rounded-lg bg-[#12192B] hover:bg-slate-800 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        ))}
                      </div>

                      {exam.portalLinks && exam.portalLinks.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-xs">
                          <span className="text-slate-400 font-mono mr-1">Cổng thi các trường thành viên / đơn vị CAND:</span>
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

                      {/* Bảng lịch trình các đợt */}
                      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0F1420] p-3">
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
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: DOSSIER CHECKLIST */}
      {activeSection === 'dossier' && (
        <section className="space-y-4">
          <div className="rounded-2xl bg-[#121723] border border-slate-800 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-xs font-mono">
                <span className="text-emerald-300 font-bold">
                  Đã chuẩn bị: {checkedVisibleCount} / {visibleDossierItems.length} giấy tờ
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-500/30 text-emerald-300 font-bold">{progressPct}%</span>
              </div>

              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => typeof window !== 'undefined' && window.print()}
                  className="px-3 py-1 rounded-xl bg-[#141923] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>In / Lưu PDF</span>
                </button>
                {checkedIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCheckedIds([])}
                    className="px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-300 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Đặt lại</span>
                  </button>
                )}
              </div>
            </div>

            <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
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
                  const isItemOpen = !!expandedChecklistIds[item.id];
                  const resolvedTitle = item.titleTemplate.replace(/\{year\}/g, String(activeYear));
                  return (
                    <div key={item.id} className="px-4 py-3 hover:bg-slate-800/20 transition-colors">
                      <div className="flex items-start gap-3">
                        <button
                          type="button"
                          onClick={() => toggleCheck(item.id)}
                          aria-label={`Đánh dấu ${resolvedTitle}`}
                          className="mt-0.5 shrink-0 cursor-pointer"
                        >
                          {isChecked ? (
                            <CheckSquare className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Square className="w-5 h-5 text-slate-500 hover:text-slate-300" />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedChecklistIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id]
                            }))
                          }
                          aria-expanded={isItemOpen}
                          className="flex-1 text-left flex items-start justify-between gap-2 cursor-pointer"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`text-sm font-bold ${isChecked ? 'line-through text-slate-400' : 'text-white'}`}>
                              {resolvedTitle}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-500/30 text-[11px] font-mono font-bold">
                              {item.requirementType}
                            </span>
                            {item.genderScope === 'MALE_ONLY' && (
                              <span className="px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-500/30 text-[11px] font-mono font-bold">
                                Chỉ áp dụng thí sinh nam
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 mt-0.5 text-slate-400">
                            {isItemOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </span>
                        </button>
                      </div>

                      <div className="nx-accordion-grid" data-open={isItemOpen ? 'true' : 'false'}>
                        <div className="nx-accordion-inner">
                          <p className="text-xs text-slate-300 pt-2 pl-8 leading-relaxed">
                            <strong className="text-slate-400">Đối tượng:</strong> {item.whoNeedsIt} ·{' '}
                            <strong className="text-amber-300">Lưu ý:</strong> {item.note}
                          </p>
                        </div>
                      </div>
                    </div>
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
