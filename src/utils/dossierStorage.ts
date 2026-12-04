/**
 * Persistent LocalStorage Keys & Dossier Storage Contracts
 * Preserves all 5 legacy storage keys identically across Build #87 UI rewrite.
 */

export const SAVED_SCHOOLS_STORAGE_KEY = 'UNIROOT_SAVED_SCHOOLS';
export const STUDENT_DOSSIER_STORAGE_KEY = 'nexora_student_dossier_v2';
export const SUITE_PROFILE_STORAGE_KEY = 'AUDITED_CANDIDATE_PROFILE_2026';
export const SUITE_ASPIRATIONS_STORAGE_KEY = 'AUDITED_ASPIRATIONS_2027';
export const CALCULATOR_STORAGE_KEY = 'nexora_calculator_state_v2';

export function loadSavedStudentDossier(): Record<string, any> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STUDENT_DOSSIER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveStudentDossier(payload: Record<string, any>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STUDENT_DOSSIER_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota / private mode errors
  }
}

export function loadSavedSchoolCodes(defaultCodes: string[] = ['BKA', 'KHA', 'QHI']): string[] {
  if (typeof window === 'undefined') return defaultCodes;
  try {
    const saved = window.localStorage.getItem(SAVED_SCHOOLS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return defaultCodes;
}

export function saveSchoolCodes(codes: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVED_SCHOOLS_STORAGE_KEY, JSON.stringify(codes));
  } catch {
    // ignore quota / private mode errors
  }
}
