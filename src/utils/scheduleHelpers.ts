import type { AdmissionsMilestone, AdmissionsSeasonYear } from '../data/admissionsSchedule2026';

export const STORAGE_KEY_CHECKLIST = 'nexora_dossier_checklist_2026_v1';

/** Lấy ngày hiện tại theo múi giờ Việt Nam (Asia/Ho_Chi_Minh, UTC+7) ở định dạng YYYY-MM-DD */
export function getVietnamTodayIso(): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    const vnNow = new Date(Date.now() + 7 * 60 * 60 * 1000);
    return vnNow.toISOString().slice(0, 10);
  }
}

export function parseIsoToUtcMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, (m || 1) - 1, d || 1);
}

export function getMilestoneRealtimeBadge(milestone: AdmissionsMilestone): {
  label: string;
  badgeClass: string;
  tone: 'past' | 'open' | 'upcoming';
} {
  const todayIso = getVietnamTodayIso();
  if (todayIso > milestone.endDate) {
    return {
      label: 'Đã qua',
      badgeClass: 'bg-[#F1F5F9] text-[#475569] border-[#CBD5E1]',
      tone: 'past',
    };
  }
  if (todayIso >= milestone.startDate && todayIso <= milestone.endDate) {
    return {
      label: 'Đang mở',
      badgeClass: 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]',
      tone: 'open',
    };
  }
  const startMs = parseIsoToUtcMs(milestone.startDate);
  const todayMs = parseIsoToUtcMs(todayIso);
  const diffDays = Math.max(1, Math.round((startMs - todayMs) / 86_400_000));
  return {
    label: `Còn ${diffDays} ngày`,
    badgeClass: 'bg-surface-tint text-brand-deep border-brand-tint',
    tone: 'upcoming',
  };
}

export function downloadTimelineIcs(year: AdmissionsSeasonYear, milestones: AdmissionsMilestone[]): void {
  const lines: string[] = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//NEXORA//Admissions Schedule//VI',
    'CALSCALE:GREGORIAN',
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
