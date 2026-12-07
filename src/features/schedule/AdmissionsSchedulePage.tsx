import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  FileCheck2,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  ADMISSIONS_TIMELINE_2026,
  ADMISSIONS_TIMELINE_2027,
  DOSSIER_CHECKLIST_ITEMS,
  getSeparateExamsByYear,
  type AdmissionsSeasonYear,
  type MilestonePhase,
} from '../../data/admissionsSchedule2026';
import {
  POLICE_MAJOR_SCREENING_GUIDES,
} from '../../data/admissionsApplicationGuides';
import {
  STORAGE_KEY_CHECKLIST,
  downloadTimelineIcs,
  getMilestoneRealtimeBadge,
  getVietnamTodayIso,
} from '../../utils/scheduleHelpers';
import { SectionHeader } from '../../ui/SectionHeader';
import { Reveal } from '../../ui/motion/Reveal';

const PHASE_FILTER_OPTIONS: ReadonlyArray<{ id: 'ALL' | MilestonePhase; label: string }> = [
  { id: 'ALL', label: 'Tất cả giai đoạn' },
  { id: 'TRUOC_THI', label: 'Trước kỳ thi THPT' },
  { id: 'THI_VA_CHO_DIEM', label: 'Kỳ thi THPT & Chờ điểm' },
  { id: 'SAU_CO_DIEM', label: 'Sau có điểm thi' },
  { id: 'NHAP_HOC', label: 'Lọc ảo & Nhập học' },
];

export const AdmissionsSchedulePage: React.FC = () => {
  const [activeYear, setActiveYear] = useState<AdmissionsSeasonYear>(2027);
  const [activeSection, setActiveSection] = useState<'timeline' | 'exams' | 'dossier' | 'guides'>('timeline');
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | MilestonePhase>('ALL');
  const [expandedMilestoneIds, setExpandedMilestoneIds] = useState<Record<string, boolean>>({});
  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_CHECKLIST);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_CHECKLIST, JSON.stringify(checkedIds));
    } catch {}
  }, [checkedIds]);

  const timeline = activeYear === 2027 ? ADMISSIONS_TIMELINE_2027 : ADMISSIONS_TIMELINE_2026;
  const filteredTimeline = useMemo(
    () => (phaseFilter === 'ALL' ? timeline : timeline.filter((m) => m.phase === phaseFilter)),
    [timeline, phaseFilter]
  );

  const separateExams = useMemo(() => getSeparateExamsByYear(activeYear), [activeYear]);
  const vietnamToday = getVietnamTodayIso();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-5 text-xs text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`LỊCH THI, KỲ THI RIÊNG & HỒ SƠ TUYỂN SINH ${activeYear}`}
          subtitle={`Đếm ngược theo múi giờ Việt Nam (Asia/Ho_Chi_Minh · Hôm nay: ${vietnamToday}), 14 kỳ thi riêng/chứng chỉ và xuất lịch .ics.`}
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-[2px] border border-[#B8C4D0] bg-white overflow-hidden divide-x divide-[#B8C4D0]">
                {([2027, 2026] as const).map((y) => (
                  <button
                    key={y}
                    type="button"
                    onClick={() => setActiveYear(y)}
                    className={`px-3 py-1.5 font-bold text-xs cursor-pointer ${
                      activeYear === y ? 'bg-brand text-white' : 'text-[#0F172A] hover:bg-surface-tint'
                    }`}
                  >
                    Mùa tuyển sinh {y}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => downloadTimelineIcs(activeYear, filteredTimeline)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] bg-brand-deep text-white font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xuất lịch (.ics)</span>
              </button>
            </div>
          }
        />
      </Reveal>

      {/* 4 Sub-Tabs: Flat Underlined Institutional Navigation */}
      <div className="flex flex-nowrap overflow-x-auto no-scrollbar border-b-2 border-hairline">
        {[
          { id: 'timeline', label: `1. Lịch trình (${filteredTimeline.length} mốc)` },
          { id: 'exams', label: `2. 14 Kỳ thi riêng & Chứng chỉ (${separateExams.length})` },
          { id: 'dossier', label: `3. Checklist Hồ sơ (${checkedIds.length}/${DOSSIER_CHECKLIST_ITEMS.length})` },
          { id: 'guides', label: '4. Sơ tuyển Công an & Nộp hồ sơ' },
        ].map((t) => {
          const active = activeSection === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveSection(t.id as 'timeline' | 'exams' | 'dossier' | 'guides')}
              className={`px-4 py-2.5 font-bold text-xs whitespace-nowrap shrink-0 cursor-pointer border-b-[3px] -mb-[2px] transition-colors ${
                active
                  ? 'border-brand text-brand-deep bg-surface-tint'
                  : 'border-transparent text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: TIMELINE */}
      {activeSection === 'timeline' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {PHASE_FILTER_OPTIONS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPhaseFilter(p.id)}
                className={`px-3 py-1.5 rounded-[2px] border text-[11px] font-bold cursor-pointer transition-colors ${
                  phaseFilter === p.id
                    ? 'bg-brand-deep text-white border-brand-deep'
                    : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="rounded-[2px] border border-hairline bg-white divide-y divide-hairline">
            {filteredTimeline.map((m) => {
              const badge = getMilestoneRealtimeBadge(m);
              const expanded = Boolean(expandedMilestoneIds[m.id]);
              return (
                <div key={m.id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded-[2px] border text-[11px] font-bold ${badge.badgeClass}`}>
                          {badge.label}
                        </span>
                        <span className="font-mono font-bold text-brand-deep flex items-center gap-1 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                          {m.startDate} → {m.endDate}
                        </span>
                        <span className="text-[11px] text-[#475569]">· {m.phaseLabel}</span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[#0F172A]">{m.title}</h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMilestoneIds((prev) => ({ ...prev, [m.id]: !prev[m.id] }))
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] border border-[#CBD5E1] bg-[#F8FAFC] hover:bg-surface-tint text-brand-deep font-bold text-[11px] cursor-pointer"
                    >
                      <span>{expanded ? 'Thu gọn' : 'Chi tiết thực hiện'}</span>
                      {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="text-[#334155]">
                    <strong>Việc cần làm:</strong> {m.actionRequired} · <strong>Nơi nộp:</strong> {m.whereToSubmit}
                  </div>

                  {expanded && m.detail && (
                    <div className="mt-2 p-3.5 rounded-[2px] bg-surface-tint border border-brand-tint space-y-2 text-[11px]">
                      <div><strong>Mô tả:</strong> {m.detail.whatIsIt}</div>
                      <div><strong>Địa điểm:</strong> {m.detail.whereDetailed}</div>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {m.detail.howItWorks.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {m.detail.registerLinks.map((lk) => (
                          <a
                            key={lk.url}
                            href={lk.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-brand text-white font-bold"
                          >
                            <span>{lk.label}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 2: 14 SEPARATE EXAMS */}
      {activeSection === 'exams' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {separateExams.map((ex) => (
            <div key={ex.id} className="rounded-[2px] border border-hairline bg-white p-4 space-y-2.5">
              <div className="space-y-1.5">
                <h3 className="text-sm font-extrabold text-brand-deep leading-snug">{ex.name}</h3>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono font-bold text-[11px]">
                    {ex.feeInfo}
                  </span>
                </div>
              </div>
              <p className="text-[#334155] leading-relaxed">{ex.whatIsIt}</p>
              <div className="p-2.5 rounded-[2px] bg-[#F8FAFC] border border-hairline text-[11px] space-y-1">
                <div className="font-bold text-[#0F172A] flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
                  <span>Các đợt thi &amp; lịch trình:</span>
                </div>
                {ex.rounds?.length > 0
                  ? ex.rounds.map((r) => `${r.roundName}: ${r.examDate}`).join(' · ')
                  : ex.howToTake.slice(0, 2).join(' · ')}
              </div>
              <div className="flex flex-wrap gap-2">
                {ex.registerLinks.map((lk) => (
                  <a
                    key={lk.url}
                    href={lk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[2px] bg-brand text-white font-bold text-[11px]"
                  >
                    <span>{lk.label}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: CHECKLIST */}
      {activeSection === 'dossier' && (
        <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
            <div className="font-extrabold text-sm text-brand-deep flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4" aria-hidden="true" />
              <span>Checklist Hồ sơ &amp; Giấy tờ cần chuẩn bị ({checkedIds.length}/{DOSSIER_CHECKLIST_ITEMS.length})</span>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-[#F8FAFC] font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In danh mục</span>
            </button>
          </div>
          <div className="divide-y divide-hairline border border-hairline rounded-[2px]">
            {DOSSIER_CHECKLIST_ITEMS.map((item) => {
              const checked = checkedIds.includes(item.id);
              return (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 p-3 cursor-pointer ${
                    checked ? 'bg-[#DCFCE7] text-[#166534]' : 'bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setCheckedIds((prev) =>
                        prev.includes(item.id)
                          ? prev.filter((x) => x !== item.id)
                          : [...prev, item.id]
                      )
                    }
                    className="mt-0.5 w-4 h-4 accent-brand"
                  />
                  <div>
                    <div className={`font-bold ${checked ? 'line-through' : ''}`}>
                      {item.titleTemplate.replace(/\{year\}/g, String(activeYear))}
                    </div>
                    <div className="text-[11px] opacity-85">
                      {item.whoNeedsIt} · {item.note}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* SECTION 4: POLICE SCREENING & SCHOOL GUIDES */}
      {activeSection === 'guides' && (
        <div className="space-y-4">
          {POLICE_MAJOR_SCREENING_GUIDES.map((g) => (
            <div key={g.id} className="rounded-[2px] border border-hairline bg-white overflow-hidden">
              <div className="px-4 py-3 bg-[#F8FAFC] border-b border-hairline font-extrabold text-sm text-brand-deep flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>{g.majorGroupTitle} — Tổ hợp: {g.examCombinations.join(', ')}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-hairline">
                {g.rounds.map((r) => (
                  <div key={r.stepNumber} className="p-3 space-y-1">
                    <div className="font-bold text-brand-deep">{r.title}</div>
                    <div className="text-[10px] font-semibold text-[#92400E]">{r.timing}</div>
                    <div className="text-[11px] text-[#334155]">{r.requirements[0]}</div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
