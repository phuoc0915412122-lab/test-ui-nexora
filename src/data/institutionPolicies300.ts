import rawPolicies from './audited_dist/15_institution_policies_300.json';

export interface SupplementaryMethodItem {
  code: string;
  name: string;
  description: string;
  threshold_or_note?: string;
}

export interface LanguageCertBand {
  band: string;
  score10?: number;
  bonus30?: number;
}

export interface LanguageCertPolicy {
  accepts_ielts: boolean;
  ielts_mode: 'CONVERT_10' | 'BONUS_30' | 'BOTH' | 'QUALIFYING_ONLY' | 'NOT_APPLICABLE';
  min_ielts?: number;
  ielts_table: LanguageCertBand[];
  other_certs: string[];
  notes: string;
}

export interface ScholarshipItem {
  name: string;
  value_summary: string;
  eligibility: string;
  how_to_apply?: string;
  submission_method?: string;
  scholarship_url?: string;
  academic_year: string;
}

export interface InstitutionEnrichedPolicy {
  institution_code: string;
  official_name: string;
  admissions_year: number;
  source_url: string;
  supplementary_methods: SupplementaryMethodItem[];
  language_cert_policy: LanguageCertPolicy;
  scholarships: ScholarshipItem[];
  verification_status: 'VERIFIED_OFFICIAL';
}

export const INSTITUTION_POLICIES_300: Record<string, InstitutionEnrichedPolicy> =
  rawPolicies as Record<string, InstitutionEnrichedPolicy>;

/**
 * Tra cứu chính sách tuyển sinh phụ, quy đổi chứng chỉ ngoại ngữ và học bổng 2026 theo mã trường.
 */
export function getEnrichedPolicyByCode(code: string): InstitutionEnrichedPolicy | null {
  if (!code) return null;
  const normalized = code.toUpperCase().trim();
  return INSTITUTION_POLICIES_300[normalized] ?? null;
}
