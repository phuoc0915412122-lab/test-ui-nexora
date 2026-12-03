export declare const MOET_UNIVERSITY_FLOOR_SCORE: number;
export declare const MOET_FAILING_SCORE_THRESHOLD: number;
export declare const MOET_REGULATION_REF: string;
export declare const SUBJECT_LABELS_VI: Record<string, string>;

export type MoetEligibilityReasonCode =
  | 'ELIGIBLE'
  | 'FAILING_SCORE'
  | 'BELOW_MOET_FLOOR_3_SUBJECTS'
  | 'BELOW_MOET_FLOOR_EXPLICIT_TOTAL'
  | 'INSUFFICIENT_2_SUBJECTS_MISSING_3RD'
  | 'IMPOSSIBLE_TO_REACH_15';

export interface MoetFailingSubject {
  key: string;
  label: string;
  score: number;
  isAptitude: boolean;
}

export interface MoetEligibilityResult {
  eligibleForUniversity: boolean;
  hasScoreData: boolean;
  hasFailingScore: boolean;
  failingSubjects: MoetFailingSubject[];
  enteredCount: number;
  currentTotal: number;
  best3Sum: number | null;
  neededThirdSubjectScore: number | null;
  reasonCode: MoetEligibilityReasonCode;
  regulationRef: string;
  warningTitle: string;
  warningMessage: string;
  alternativePathHint: string;
}

export interface EvaluateMoetEligibilityParams {
  scores?: Record<string, number | string | null | undefined>;
  aptitudeScores?: Record<string, number | string | null | undefined>;
  comboSubjects?: string[];
  explicitComboScore?: number | null;
}

export declare function formatViScore(value: number): string;
export declare function normalizeSubjectKey(rawKey: string): string;
export declare function parseSubjectScoresFromText(text: string): {
  scores: Record<string, number>;
  explicitTotalScore: number | null;
};
export declare function evaluateMoetEligibility(
  params?: EvaluateMoetEligibilityParams
): MoetEligibilityResult;
