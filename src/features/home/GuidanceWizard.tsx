import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardList,
  Compass,
  Globe,
  Loader2,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Split,
  Trash2,
} from 'lucide-react';
import {
  CULTURAL_SUBJECTS_META,
  MBTI_ASSESSMENT_QUESTIONS_12,
  MBTI_DICHOTOMY_AXES,
  MBTI_PROFILES_CATALOG,
  SAMPLE_DIEP_TRONG_KHANG_PROFILE,
  SEMESTER_LABELS,
  analyzeSemesterGradebook,
  buildStructuredFuturePanorama,
  createEmptySemesterGradebook,
  evaluateMbtiAssessment,
  type FuturePanoramaReport,
  type SemesterGradebook,
  type SemesterKey,
} from '../../data/structuredAdmissionsCatalog';
import { WORK_VALUES_6, type StudentGradeLevel } from '../../data/scientificGuidanceEnhancements';
import { ACTIVE_PRIMARY_INSTITUTION_COUNT } from '../../utils/campusDirectoryEntries';
import {
  CAREER_CATALOG,
  getMajorAdmissionRecords,
  getSelectableMajorKey,
  getTargetJobsForMajor,
  resolveCatalogMajorByKey,
  type CareerCatalogEntry,
} from '../../services/careerCatalog';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import { AUDITED_INSTITUTIONS_300 } from '../../data/auditedInstitutionsData';
import { SORTED_PROVINCES_34 } from '../../services/unifiedSearchEngine';
import {
  checkServerAIStatus,
  computeAvailableComboScores,
  getDiagnosisProvider,
  isAptitudeOnlyMajor,
  requestDeepSeekFullPanoramaReport,
  requestGeminiDossierDiagnosis,
  requestGeminiUniversityRecommendations,
  setDiagnosisProvider,
  type DiagnosisProvider,
  type GeneratedUniversityRecommendation,
} from '../../services/geminiService';
import {
  createRiasecProfileFromNormalizedScores,
  hasRiasecProfileVariation,
  rankMajorsByEvidence,
  type RiasecCode,
  type RiasecProfile,
} from '../../services/assessment/recommendationEngine';
import { evaluateMoetEligibility } from '../../utils/moetEligibility.js';
import {
  APTITUDE_SUBJECTS_METADATA,
  mapComboSubjectToPortalKey,
} from '../../utils/calculatorHelpers';
import {
  STUDENT_DOSSIER_STORAGE_KEY,
  loadSavedStudentDossier,
  saveStudentDossier,
} from '../../utils/dossierStorage';
import { formatCanonicalHollandCode } from '../../utils/riasecHelpers';
import {
  formatScore2,
  isIntermediateDecimalDraft,
  parseVietnameseScore,
  roundScore2,
  validateScoreInput,
} from '../../utils/scoreUtils';
import { useStudentSession } from '../../context/StudentSessionContext';
import { SectionHeader } from '../../ui/SectionHeader';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { StepTransition } from '../../ui/StepTransition';
import { HollandHexagonRadar } from '../shared/HollandHexagonRadar';
import { RiasecAssessment } from '../shared/RiasecAssessment';
import { DossierReviewPanel } from '../counselor/DossierReviewPanel';
import { PrintDossierSheet } from '../counselor/PrintDossierSheet';
import { FuturePanoramaReportView } from './FuturePanoramaReportView';

export type GuidanceStepKey =
  | 'step-holland'
  | 'step-personality'
  | 'step-interests'
  | 'step-scores'
  | 'step-review';

type PersonalityMethod = 'axes' | 'quiz' | 'pick16';
type MbtiAxisId = 'EI' | 'SN' | 'TF' | 'JP';
type MbtiPolePick = Partial<Record<MbtiAxisId, 'A' | 'B'>>;

const GUIDANCE_STEPS: Array<{ id: GuidanceStepKey; num: string; title: string; sub: string }> = [
  { id: 'step-holland', num: '01', title: 'Holland', sub: 'RIASEC · lục giác 6 trục' },
  { id: 'step-personality', num: '02', title: 'Tính cách', sub: 'MBTI · 4 trục / 12 câu / 16 nhóm' },
  { id: 'step-interests', num: '03', title: 'Sở thích', sub: 'Định hướng · giá trị nghề' },
  { id: 'step-scores', num: '04', title: 'Điểm', sub: 'Học bạ 6 HK · năng khiếu' },
  { id: 'step-review', num: '05', title: 'Tổng hợp & hồ sơ', sub: 'Xác nhận trước khi chẩn đoán' },
];

interface StepEntryOption {
  key: string;
  eyebrow: string;
  title: string;
  desc: string;
  cta: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

/** "Lá bài" chọn cách nhập dữ liệu cho mỗi bước — công cụ chỉ mở sau khi chọn. */
const StepEntryPrompt: React.FC<{
  title: string;
  subtitle: string;
  options: StepEntryOption[];
  columns?: 2 | 3;
  footnote?: React.ReactNode;
}> = ({ title, subtitle, options, columns = 3, footnote }) => (
  <div className="rounded-[2px] border border-hairline bg-white p-5 sm:p-6 space-y-4">
    <div>
      <h3 className="text-base sm:text-lg font-extrabold text-brand-deep">{title}</h3>
      <p className="mt-1 text-sm text-[#475569]">{subtitle}</p>
    </div>
    <div
      className={`grid grid-cols-1 ${columns === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-3`}
    >
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.key}
            type="button"
            onClick={option.onSelect}
            className="nx-card group rounded-[2px] border border-[#D8DDE2] bg-white p-4 text-left hover:bg-surface-tint hover:border-brand cursor-pointer flex flex-col gap-2.5 active:scale-[0.99] transition-colors"
          >
            <span className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wide text-[#64748B]">
                {option.eyebrow}
              </span>
              <Icon className="w-5 h-5 text-brand-deep" />
            </span>
            <span className="text-base font-extrabold leading-snug text-brand-deep">{option.title}</span>
            <span className="text-xs sm:text-sm leading-relaxed text-[#475569]">{option.desc}</span>
            <span className="mt-auto pt-1 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-brand">
              {option.cta}
              <ArrowRight
                className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </span>
          </button>
        );
      })}
    </div>
    {footnote ? <div className="pt-1">{footnote}</div> : null}
  </div>
);

interface GuidanceWizardProps {
  onSelectSchool?: (schoolCode: string, campusId?: string) => void;
  onNavigateToCombos?: () => void;
  onNavigateToPathways?: () => void;
  onOpenAIChat?: (prompt?: string) => void;
}

interface LiveSchoolResearchResult {
  institutionCode: string;
  institutionName: string;
  admissionsYear: string;
  admissionsSummary: string;
  admissionMethods: Array<{ name: string; detail: string; sourceUrl?: string }>;
  sources: Array<{ title: string; url: string }>;
}

export const GuidanceWizard: React.FC<GuidanceWizardProps> = ({
  onSelectSchool,
  onNavigateToCombos,
  onNavigateToPathways,
  onOpenAIChat,
}) => {
  const {
    selectMajor: syncSessionMajor,
    selectCombo: syncSessionCombo,
    setTargetScore: syncSessionScore,
    savedSchoolCodes,
    addSavedSchool,
  } = useStudentSession();

  const savedDossier = useMemo(() => loadSavedStudentDossier(), []);

  const [activeTab, setActiveTab] = useState<GuidanceStepKey>('step-holland');
  const [stepDirection, setStepDirection] = useState<1 | -1>(1);
  const activeStepRef = useRef<GuidanceStepKey>('step-holland');

  /** Mọi thay đổi bước đi qua đây để biết hướng trượt (tới = +1, lùi = -1). */
  const goToStep = useCallback((next: GuidanceStepKey) => {
    if (next === activeStepRef.current) return;
    const from = GUIDANCE_STEPS.findIndex((s) => s.id === activeStepRef.current);
    const to = GUIDANCE_STEPS.findIndex((s) => s.id === next);
    setStepDirection(to >= from ? 1 : -1);
    activeStepRef.current = next;
    setActiveTab(next);
  }, []);
  const [hollandMethod, setHollandMethod] = useState<'quiz' | 'manual' | null>(null);
  const [personalityMethod, setPersonalityMethod] = useState<PersonalityMethod | null>(null);
  const [mbtiPoles, setMbtiPoles] = useState<MbtiPolePick>(
    savedDossier?.mbtiPoles && typeof savedDossier.mbtiPoles === 'object' ? savedDossier.mbtiPoles : {}
  );
  const [mbtiPickedCode, setMbtiPickedCode] = useState<string>(savedDossier?.mbtiPickedCode || '');
  const [dossierCode, setDossierCode] = useState<string>(savedDossier?.dossierCode || '');
  const [dossierIssuedAt, setDossierIssuedAt] = useState<string>(savedDossier?.dossierIssuedAt || '');
  const [studentName, setStudentName] = useState<string>(savedDossier?.studentName || 'Thí sinh THPT');
  const [gradeLevel, setGradeLevel] = useState<StudentGradeLevel>(savedDossier?.gradeLevel || 'GRADE_12');
  const [selectedWorkValues, setSelectedWorkValues] = useState<string[]>(
    Array.isArray(savedDossier?.selectedWorkValues) ? savedDossier.selectedWorkValues : []
  );
  const [careerInterests, setCareerInterests] = useState<string>(savedDossier?.careerInterests || '');
  const [careerStrengths, setCareerStrengths] = useState<string>(savedDossier?.careerStrengths || '');
  const [careerWeaknesses, setCareerWeaknesses] = useState<string>(savedDossier?.careerWeaknesses || '');

  // RIASEC & MBTI state
  const [riasecScores, setRiasecScores] = useState<Record<RiasecCode, number>>(
    savedDossier?.riasecScores || { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 }
  );
  const [riasecProfile, setRiasecProfile] = useState<RiasecProfile | null>(null);

  const [mbtiAnswers, setMbtiAnswers] = useState<Record<number, 'A' | 'B'>>(
    savedDossier?.mbtiAnswers || {}
  );
  const mbtiEval = useMemo(() => evaluateMbtiAssessment(mbtiAnswers), [mbtiAnswers]);
  const mbtiQuizCode = mbtiEval.isComplete ? mbtiEval.code : '';
  const mbtiPoleCode = useMemo(() => {
    const complete = MBTI_DICHOTOMY_AXES.every((axis) => mbtiPoles[axis.axisId]);
    if (!complete) return '';
    return MBTI_DICHOTOMY_AXES.map((axis) =>
      mbtiPoles[axis.axisId] === 'A' ? axis.poleA.code : axis.poleB.code
    ).join('');
  }, [mbtiPoles]);
  const mbtiPickedValid = MBTI_PROFILES_CATALOG[mbtiPickedCode] ? mbtiPickedCode : '';
  // Mã MBTI dùng chung cho chẩn đoán, báo cáo 360 và panel tổng hợp.
  const mbtiCode =
    personalityMethod === 'axes' && mbtiPoleCode
      ? mbtiPoleCode
      : personalityMethod === 'quiz' && mbtiQuizCode
        ? mbtiQuizCode
        : personalityMethod === 'pick16' && mbtiPickedValid
          ? mbtiPickedValid
          : mbtiPoleCode || mbtiQuizCode || mbtiPickedValid;
  const mbtiMeta = mbtiCode ? MBTI_PROFILES_CATALOG[mbtiCode] : undefined;
  const mbtiPoleSummary = useMemo(
    () =>
      MBTI_DICHOTOMY_AXES.map((axis, index) => {
        const pick = mbtiPoles[axis.axisId];
        if (pick === 'A') return axis.poleA.name;
        if (pick === 'B') return axis.poleB.name;
        const letter = mbtiCode[index];
        if (letter === axis.poleA.code) return axis.poleA.name;
        if (letter === axis.poleB.code) return axis.poleB.name;
        return '';
      }).filter(Boolean),
    [mbtiPoles, mbtiCode]
  );

  // Gradebook, Per-Subject THPT & Aptitude Scores
  const [gradebook, setGradebook] = useState<SemesterGradebook>(() =>
    savedDossier?.gradebook || createEmptySemesterGradebook()
  );
  const [thptSubjectScores, setThptSubjectScores] = useState<Record<string, number | ''>>(
    savedDossier?.thptSubjectScores || {}
  );
  const [aptitudeScores, setAptitudeScores] = useState<Record<string, number | ''>>(
    savedDossier?.aptitudeScores || {}
  );
  const [electivePair, setElectivePair] = useState<[string, string]>(
    savedDossier?.electivePair || ['physics', 'chemistry']
  );

  // Score mode checkboxes (THPT & Học bạ can be checked independently or both)
  const [useThptMode, setUseThptMode] = useState<boolean>(
    typeof savedDossier?.useThptMode === 'boolean' ? savedDossier.useThptMode : true
  );
  const [useHocBaMode, setUseHocBaMode] = useState<boolean>(
    typeof savedDossier?.useHocBaMode === 'boolean' ? savedDossier.useHocBaMode : true
  );
  const [showExtraLangs, setShowExtraLangs] = useState<boolean>(false);
  const [showThptExtraLangs, setShowThptExtraLangs] = useState<boolean>(false);
  const [majorQuickFilter, setMajorQuickFilter] = useState<string>('');
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});
  const [step4Errors, setStep4Errors] = useState<Record<string, string>>({});

  const effectiveGradebook = useMemo<SemesterGradebook>(() => {
    if (useHocBaMode) return gradebook;
    return createEmptySemesterGradebook();
  }, [gradebook, useHocBaMode]);

  const effectiveThptFallback = useMemo<Record<string, number | ''>>(() => {
    if (!useThptMode) return {};
    return thptSubjectScores;
  }, [thptSubjectScores, useThptMode]);

  const gradebookSummary = useMemo(
    () => analyzeSemesterGradebook(effectiveGradebook, effectiveThptFallback, electivePair),
    [effectiveGradebook, effectiveThptFallback, electivePair]
  );

  // Combined latest scores map (THPT subject score overrides Học bạ when THPT mode is active)
  const latestSubjectScores = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (useHocBaMode) {
      for (const subj of CULTURAL_SUBJECTS_META) {
        const rec = gradebook[subj.key];
        if (!rec || rec.notStudied) continue;
        for (let i = SEMESTER_LABELS.length - 1; i >= 0; i--) {
          const val = rec[SEMESTER_LABELS[i].key];
          if (typeof val === 'number' && Number.isFinite(val)) {
            map[subj.key] = val;
            break;
          }
        }
      }
    }
    if (useThptMode) {
      for (const [key, val] of Object.entries(thptSubjectScores)) {
        if (typeof val === 'number' && Number.isFinite(val)) {
          map[key] = val;
        }
      }
    }
    return map;
  }, [gradebook, thptSubjectScores, useThptMode, useHocBaMode]);

  // Selection state across Steps 1 -> 5
  const [selectedMajorKey, setSelectedMajorKey] = useState<string>(
    savedDossier?.selectedMajorCode || savedDossier?.selectedMajorName || ''
  );
  const [selectedComboCode, setSelectedComboCode] = useState<string>(
    savedDossier?.selectedComboCode || ''
  );
  const [expectedScoreInput, setExpectedScoreInput] = useState<string>(
    savedDossier?.expectedScoreInput || ''
  );
  const [selectedTargetJob, setSelectedTargetJob] = useState<string>(
    savedDossier?.selectedTargetJob || ''
  );

  // Filters for Step 3
  const [maxTuitionMln, setMaxTuitionMln] = useState<number>(
    typeof savedDossier?.maxTuitionMln === 'number' ? savedDossier.maxTuitionMln : 45
  );
  const [selectedRegions, setSelectedRegions] = useState<Array<'BAC' | 'TRUNG' | 'NAM' | 'DBSCL'>>(
    Array.isArray(savedDossier?.selectedRegions) && savedDossier.selectedRegions.length > 0
      ? savedDossier.selectedRegions
      : ['BAC', 'TRUNG', 'NAM', 'DBSCL']
  );
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState<string>(
    typeof savedDossier?.selectedProvinceFilter === 'string'
      ? savedDossier.selectedProvinceFilter
      : ''
  );
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string>(
    savedDossier?.selectedSchoolCode || ''
  );
  const [selectedSchoolName, setSelectedSchoolName] = useState<string>(
    savedDossier?.selectedSchoolName || ''
  );

  // AI Diagnosis, University Recs, Live Research & 360 Report
  const [diagnosisProvider, setDiagnosisProviderState] = useState<DiagnosisProvider>(() => getDiagnosisProvider());
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisSummary, setDiagnosisSummary] = useState<string>('');
  const [diagnosisSource, setDiagnosisSource] = useState<'ai' | 'local' | null>(null);
  const [diagnosisModelLabel, setDiagnosisModelLabel] = useState<string>('');
  const [diagnosisError, setDiagnosisError] = useState<{
    code: string;
    message: string;
    provider?: string;
  } | null>(null);
  const [schoolLookupNotice, setSchoolLookupNotice] = useState<{
    code: string;
    message: string;
    provider?: string;
  } | null>(null);
  const [setupBlocked, setSetupBlocked] = useState(false);
  const [isRecheckingSetup, setIsRecheckingSetup] = useState(false);
  const [setupRecheckNote, setSetupRecheckNote] = useState('');
  const [recommendedMajors, setRecommendedMajors] = useState<
    Array<{ key: string; name: string; codeTT09: string; reason: string; combos: string[]; matchScore: number }>
  >([]);

  const changeDiagnosisProvider = (provider: DiagnosisProvider) => {
    setDiagnosisProvider(provider);
    setDiagnosisProviderState(provider);
    setDiagnosisError(null);
    setSchoolLookupNotice(null);
    setSetupBlocked(false);
    setSetupRecheckNote('');
  };

  const [isLoadingSchools, setIsLoadingSchools] = useState(false);
  const [schoolRecs, setSchoolRecs] = useState<GeneratedUniversityRecommendation[]>([]);
  const [schoolRecsHeadline, setSchoolRecsHeadline] = useState<string>('');
  const [schoolRecsError, setSchoolRecsError] = useState<string>('');
  const [schoolFiltersDirty, setSchoolFiltersDirty] = useState(false);

  const [liveResearchingCode, setLiveResearchingCode] = useState<string | null>(null);
  const [liveResearchResult, setLiveResearchResult] = useState<LiveSchoolResearchResult | null>(null);

  const [panoramaReport, setPanoramaReport] = useState<FuturePanoramaReport | null>(null);
  const [isRefreshingPanorama, setIsRefreshingPanorama] = useState(false);

  const currentMajor = useMemo<CareerCatalogEntry | null>(() => {
    if (selectedMajorKey) {
      const resolved = resolveCatalogMajorByKey(selectedMajorKey);
      if (resolved) return resolved;
      const fromRecommended = recommendedMajors.find((m) => m.key === selectedMajorKey);
      if (fromRecommended) {
        const hasOfficialCode = /^\d{7}$/.test(fromRecommended.codeTT09);
        return {
          id: fromRecommended.key,
          codeTT09: hasOfficialCode ? fromRecommended.codeTT09 : '',
          isOfficialCode: hasOfficialCode,
          name: fromRecommended.name,
          sector: 'NGANH_KHAC',
          admissionsCombos: fromRecommended.combos,
          targetJobs: [],
          institutionCodes: [],
          programCount: 0,
          admissionRecordCount: 0,
        };
      }
    }
    return null;
  }, [selectedMajorKey, recommendedMajors]);

  const parsedExpectedScore = useMemo(() => {
    const n = parseVietnameseScore(expectedScoreInput);
    return n !== null && n >= 0 && n <= 30 ? n : null;
  }, [expectedScoreInput]);

  // Persist dossier changes
  useEffect(() => {
    saveStudentDossier({
      studentName,
      gradeLevel,
      selectedWorkValues,
      careerInterests,
      careerStrengths,
      careerWeaknesses,
      riasecScores,
      mbtiAnswers,
      gradebook,
      thptSubjectScores,
      useThptMode,
      useHocBaMode,
      aptitudeScores,
      electivePair,
      scores: latestSubjectScores,
      selectedMajorName: currentMajor?.name || '',
      selectedMajorCode: currentMajor?.codeTT09 || '',
      selectedComboCode,
      expectedScoreInput,
      selectedTargetJob,
      maxTuitionMln,
      selectedRegions,
      selectedProvinceFilter,
      selectedSchoolCode,
      selectedSchoolName,
      mbtiPoles,
      mbtiPickedCode,
      dossierCode,
      dossierIssuedAt,
    });
  }, [
    studentName,
    gradeLevel,
    selectedWorkValues,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    riasecScores,
    mbtiAnswers,
    gradebook,
    thptSubjectScores,
    useThptMode,
    useHocBaMode,
    aptitudeScores,
    electivePair,
    latestSubjectScores,
    currentMajor,
    selectedComboCode,
    expectedScoreInput,
    selectedTargetJob,
    maxTuitionMln,
    selectedRegions,
    selectedProvinceFilter,
    selectedSchoolCode,
    selectedSchoolName,
    mbtiPoles,
    mbtiPickedCode,
    dossierCode,
    dossierIssuedAt,
  ]);

  // Sync Session Context
  useEffect(() => {
    if (currentMajor) {
      syncSessionMajor({ name: currentMajor.name, codeTT09: currentMajor.codeTT09 });
    }
  }, [currentMajor]);

  useEffect(() => {
    if (selectedComboCode) syncSessionCombo(selectedComboCode);
  }, [selectedComboCode]);

  useEffect(() => {
    if (parsedExpectedScore !== null) syncSessionScore(parsedExpectedScore);
  }, [parsedExpectedScore]);

  const handleDecimalScoreChange = (
    fieldKey: string,
    raw: string,
    min: number,
    max: number,
    label: string,
    onCommit: (val: number | '') => void
  ) => {
    setScoreDrafts((prev) => ({ ...prev, [fieldKey]: raw }));
    if (isIntermediateDecimalDraft(raw)) {
      setStep4Errors((prev) => {
        if (!(fieldKey in prev)) return prev;
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
      return;
    }
    const check = validateScoreInput(raw, min, max, label);
    setStep4Errors((prev) => {
      const next = { ...prev };
      if (check.error) next[fieldKey] = check.error;
      else delete next[fieldKey];
      return next;
    });
    if (check.isEmpty) {
      onCommit('');
    } else if (check.isValid && check.value !== null) {
      onCommit(roundScore2(check.value));
    }
  };

  const handleDecimalScoreBlur = (fieldKey: string) => {
    setScoreDrafts((prev) => {
      if (!(fieldKey in prev) || step4Errors[fieldKey]) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  };

  const handleExpectedScoreBlur = () => {
    if (!expectedScoreInput.trim()) return;
    if (parsedExpectedScore !== null) {
      setExpectedScoreInput(formatScore2(parsedExpectedScore));
    }
  };

  const handleGradeCellChange = (subjectKey: string, semester: SemesterKey, raw: string, label: string) => {
    handleDecimalScoreChange(`hb:${subjectKey}:${semester}`, raw, 0, 10, label, (val) => {
      setGradebook((prev) => ({
        ...prev,
        [subjectKey]: {
          ...(prev[subjectKey] || {
            hk1_10: '',
            hk2_10: '',
            hk1_11: '',
            hk2_11: '',
            hk1_12: '',
            hk2_12: '',
          }),
          [semester]: val,
        },
      }));
    });
  };

  const handleThptSubjectChange = (subjectKey: string, raw: string, label: string) => {
    handleDecimalScoreChange(`thpt:${subjectKey}`, raw, 0, 10, label, (val) => {
      setThptSubjectScores((prev) => ({
        ...prev,
        [subjectKey]: val,
      }));
    });
  };

  const handleAptitudeChange = (subjectKey: string, raw: string, label: string) => {
    handleDecimalScoreChange(`apt:${subjectKey}`, raw, 0, 10, label, (val) => {
      setAptitudeScores((prev) => ({
        ...prev,
        [subjectKey]: val,
      }));
    });
  };

  const handleClearAllStep4Scores = () => {
    setGradebook(createEmptySemesterGradebook());
    setThptSubjectScores({});
    setAptitudeScores({});
    setExpectedScoreInput('');
    setScoreDrafts({});
    setStep4Errors({});
  };

  const handleFillSampleStep4Scores = () => {
    setGradebook(SAMPLE_DIEP_TRONG_KHANG_PROFILE.gradebook);
    setThptSubjectScores({
      math: 8.8,
      literature: 7.75,
      english: 8.5,
      physics: 8.25,
      chemistry: 8.0,
      informatics: 9.0,
    });
    setExpectedScoreInput('25.55');
    setScoreDrafts({});
    setStep4Errors({});
  };

  const handleResetDossier = () => {
    try {
      window.localStorage.removeItem(STUDENT_DOSSIER_STORAGE_KEY);
    } catch {}
    setCareerInterests('');
    setCareerStrengths('');
    setCareerWeaknesses('');
    setRiasecScores({ R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 });
    setMbtiAnswers({});
    setGradebook(createEmptySemesterGradebook());
    setThptSubjectScores({});
    setAptitudeScores({});
    setScoreDrafts({});
    setStep4Errors({});
    setUseThptMode(true);
    setUseHocBaMode(true);
    setMajorQuickFilter('');
    setSelectedMajorKey('');
    setSelectedComboCode('');
    setExpectedScoreInput('');
    setSelectedTargetJob('');
    setSelectedSchoolCode('');
    setSelectedSchoolName('');
    setSelectedProvinceFilter('');
    setSelectedRegions(['BAC', 'TRUNG', 'NAM', 'DBSCL']);
    setRecommendedMajors([]);
    setSchoolRecs([]);
    setSchoolFiltersDirty(false);
    setPanoramaReport(null);
    setHollandMethod(null);
    setPersonalityMethod(null);
    setMbtiPoles({});
    setMbtiPickedCode('');
    setDossierCode('');
    setDossierIssuedAt('');
    setStepDirection(-1);
    activeStepRef.current = 'step-holland';
    setActiveTab('step-holland');
  };

  const handleIssueDossier = () => {
    if (dossierCode) return;
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const initials =
      studentName
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^A-Za-z]/g, '')
        .slice(0, 3)
        .toUpperCase() || 'TS';
    const suffix = Math.random().toString(36).slice(2, 6).toUpperCase();
    setDossierIssuedAt(`${dd}/${mm}/${yyyy}`);
    setDossierCode(`NX-${String(yyyy).slice(-2)}${mm}-${initials}-${suffix}`);
  };

  const providerLabelFor = (provider?: string) => {
    const p = String(provider || '').toUpperCase();
    if (p === 'GROQ') return 'Groq';
    if (p === 'DEEPSEEK') return 'DeepSeek';
    if (p === 'GEMINI') return 'Gemini';
    return '';
  };

  const buildDiagnosisErrorNotice = (code: string, provider?: string) => {
    const providerLabel = providerLabelFor(provider);
    const providerSuffix = providerLabel ? ` (nhà cung cấp ${providerLabel})` : '';
    if (code === 'AI_NOT_CONFIGURED') {
      return `Chưa cấu hình API chẩn đoán${providerSuffix}: máy chủ chưa có khóa API hợp lệ. Các gợi ý bên dưới do bộ phân tích cục bộ tạo. Cần thêm khóa API rồi kiểm tra lại cấu hình trước khi chạy lại.`;
    }
    if (code === 'AI_CREDITS_REQUIRED') {
      return `API chẩn đoán đã hết credit${providerSuffix}: nhà cung cấp từ chối vì không đủ số dư. Các gợi ý bên dưới do bộ phân tích cục bộ tạo. Cần nạp credit hoặc dùng khóa còn hạn mức rồi kiểm tra lại cấu hình.`;
    }
    return '';
  };

  const handleRecheckSetup = async () => {
    setIsRecheckingSetup(true);
    setSetupRecheckNote('');
    try {
      const status = await checkServerAIStatus();
      const activeFailureCode = diagnosisError?.code || schoolLookupNotice?.code;
      const leftoverCreditCase = activeFailureCode === 'AI_CREDITS_REQUIRED';
      const ready = Boolean(status.hasGroqKey);
      if (ready) {
        setSetupBlocked(false);
        setDiagnosisError(null);
        setSchoolLookupNotice(null);
        setSetupRecheckNote(
          leftoverCreditCase
            ? `Máy chủ đã có khóa Groq API (${status.analysisProvider || 'Groq'}). Số dư không kiểm tra được từ trình duyệt — chỉ chạy lại sau khi xác nhận.`
            : `Máy chủ đã có khóa Groq API (${status.analysisProvider || 'Groq'}). Có thể chạy lại chẩn đoán.`
        );
      } else {
        setSetupRecheckNote(
          'Máy chủ vẫn chưa có khóa Groq API (APIgroq1..5). Cần thêm biến môi trường rồi kiểm tra lại.'
        );
      }
    } catch {
      setSetupRecheckNote('Không kiểm tra được trạng thái máy chủ lúc này. Vui lòng thử lại.');
    } finally {
      setIsRecheckingSetup(false);
    }
  };

  const renderRecheckStatusNote = () => {
    if (!setupRecheckNote) return null;
    const isCreditNotice = setupRecheckNote.includes('credit');
    return (
      <div
        role="status"
        className={`p-3 rounded-[2px] border text-xs font-semibold ${
          isCreditNotice
            ? 'border-[#FCD34D] bg-[#FFFBEB] text-[#92400E]'
            : 'border-brand-tint bg-surface-tint text-brand-deep'
        }`}
      >
        {setupRecheckNote}
      </div>
    );
  };

  const renderServerNoticeBanner = (
    notice: { code: string; message: string; provider?: string },
    showLockCaption: boolean
  ) => (
    <div
      role="alert"
      className="p-3.5 rounded-[2px] border border-[#FCA5A5] bg-[#FEF2F2] text-[#991B1B] space-y-2 text-xs"
    >
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
        <div className="font-semibold leading-relaxed">{notice.message}</div>
      </div>
      {setupBlocked && (
        <div className="flex flex-wrap items-center gap-2 pl-6">
          <button
            type="button"
            onClick={handleRecheckSetup}
            disabled={isRecheckingSetup}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[2px] border border-[#FCA5A5] bg-white text-[#991B1B] font-bold text-[11px] cursor-pointer disabled:opacity-60"
          >
            {isRecheckingSetup ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>Kiểm tra lại cấu hình</span>
          </button>
          {showLockCaption && (
            <span className="text-[11px] font-semibold">
              Nút chạy lại đang tạm khóa cho tới khi cấu hình xong.
            </span>
          )}
        </div>
      )}
      {setupRecheckNote && (
        <p className="pl-6 text-[11px] font-semibold">{setupRecheckNote}</p>
      )}
    </div>
  );

  // Step 1: Run Diagnosis
  const handleRunDiagnosis = async () => {
    setIsDiagnosing(true);
    setDiagnosisSource(null);
    setDiagnosisModelLabel('');
    setDiagnosisError(null);
    setSetupRecheckNote('');
    try {
      const effectiveProfile =
        riasecProfile ||
        (Object.values(riasecScores).some((v) => v > 0)
          ? createRiasecProfileFromNormalizedScores(riasecScores)
          : null);
      const canonicalHolland = formatCanonicalHollandCode(riasecScores, 3);

      const availableCombos = computeAvailableComboScores(latestSubjectScores, aptitudeScores);
      const availableComboSet = new Set(Object.keys(availableCombos));
      const hasAnyApt = Object.values(aptitudeScores).some((v) => typeof v === 'number' && v > 0);
      const safeCatalogPool = !hasAnyApt
        ? CAREER_CATALOG.filter((m) => !isAptitudeOnlyMajor(m))
        : CAREER_CATALOG;
      const comboFilteredPool =
        availableComboSet.size > 0 && !hasAnyApt
          ? safeCatalogPool.filter((m) => (m.admissionsCombos || []).some((c) => availableComboSet.has(c)))
          : safeCatalogPool;
      const activePool = comboFilteredPool.length > 0 ? comboFilteredPool : safeCatalogPool;

      const aiRes = await requestGeminiDossierDiagnosis({
        scores: latestSubjectScores,
        aptitudeScores,
        careerInterests,
        careerStrengths,
        careerWeaknesses,
        dominantRiasec: canonicalHolland,
        riasec: riasecScores,
        studentName,
        mbtiType: mbtiCode,
        electiveSubjects: electivePair,
        gradebookSummary,
        maxTuition: maxTuitionMln,
        selectedRegions,
        selectedProvince: selectedProvinceFilter || undefined,
      });

      const isDeterministicFallback =
        !aiRes.modelUsed || /Động cơ Cân bằng Đa chiều|deterministic|local/i.test(aiRes.modelUsed);

      const aiErrorCode = String(aiRes.errorCode || '');
      const isSetupBlock = aiErrorCode === 'AI_NOT_CONFIGURED' || aiErrorCode === 'AI_CREDITS_REQUIRED';
      setSetupBlocked(isSetupBlock);
      if (aiErrorCode || aiRes.error) {
        setDiagnosisError({
          code: aiErrorCode || 'AI_FALLBACK',
          message:
            buildDiagnosisErrorNotice(aiErrorCode, aiRes.errorProvider) ||
            aiRes.error ||
            'Máy chủ phân tích chưa phản hồi. Các gợi ý bên dưới do bộ phân tích cục bộ tạo.',
          provider: aiRes.errorProvider,
        });
      }

      if (aiRes.success && Array.isArray(aiRes.diagnosis?.recommendations) && aiRes.diagnosis.recommendations.length > 0) {
        const rawMerged = aiRes.diagnosis.recommendations.slice(0, 9).map((rec, idx) => {
          const recName = String(rec.name || '').trim();
          const recLower = recName.toLowerCase();
          const matchedEntry =
            CAREER_CATALOG.find((c) => rec.codeTT09 && c.codeTT09 === rec.codeTT09) ||
            CAREER_CATALOG.find((c) => c.name.toLowerCase() === recLower) ||
            CAREER_CATALOG.find(
              (c) =>
                recLower.length >= 4 &&
                (c.name.toLowerCase().includes(recLower) || recLower.includes(c.name.toLowerCase()))
            );
          const key = matchedEntry
            ? getSelectableMajorKey(matchedEntry)
            : `${rec.codeTT09 || 'AI'}__${recName}`;
          const cat = resolveCatalogMajorByKey(key);
          return {
            key,
            name: matchedEntry?.name || recName || 'Ngành đào tạo',
            codeTT09: rec.codeTT09 || matchedEntry?.codeTT09 || cat?.codeTT09 || '',
            reason: rec.reason || 'Phù hợp năng lực và sở thích đã khai báo.',
            combos: cat?.admissionsCombos?.length
              ? cat.admissionsCombos
              : Array.isArray(rec.suitableCombos) && rec.suitableCombos.length > 0
                ? rec.suitableCombos
                : ['A00', 'D01'],
            matchScore:
              typeof rec.matchScore === 'number'
                ? rec.matchScore
                : Math.max(70, 93 - idx * 3),
          };
        });

        // Strict combo filter: drop majors that don't accept any of the candidate's scored combinations
        const comboMatchedRecs =
          availableComboSet.size > 0 && !hasAnyApt
            ? rawMerged.filter((rec) => rec.combos.some((c) => availableComboSet.has(c)))
            : rawMerged;
        const mergedRecs = [...comboMatchedRecs];
        if (availableComboSet.size > 0 && !hasAnyApt && mergedRecs.length < 6) {
          const seenKeys = new Set(mergedRecs.map((m) => m.key));
          const localTopUp = rankMajorsByEvidence(
            activePool.map((c) => ({
              codeTT09: c.codeTT09,
              codeTT74: c.codeTT74,
              name: c.name,
              sector: c.sector,
              targetJobs: c.targetJobs,
              admissionsCombos: c.admissionsCombos || [],
            })),
            effectiveProfile && hasRiasecProfileVariation(effectiveProfile) ? effectiveProfile : null,
            `${careerInterests} ${careerStrengths}`.trim()
          );
          for (let i = 0; i < localTopUp.length && mergedRecs.length < 6; i++) {
            const item = localTopUp[i];
            const matchedEntry = CAREER_CATALOG.find(
              (c) => c.codeTT09 === item.codeTT09 && c.name === item.name
            );
            const key = matchedEntry ? getSelectableMajorKey(matchedEntry) : `${item.codeTT09}__${item.name}`;
            if (seenKeys.has(key)) continue;
            const cat = resolveCatalogMajorByKey(key);
            const combos = cat?.admissionsCombos || item.admissionsCombos || [];
            if (!combos.some((c) => availableComboSet.has(c))) continue;
            seenKeys.add(key);
            mergedRecs.push({
              key,
              name: item.name,
              codeTT09: item.codeTT09 || cat?.codeTT09 || '',
              reason: item.explanation || 'Phù hợp tổ hợp điểm và thiên hướng đã khai báo.',
              combos,
              matchScore: item.interestSimilarityIndex ?? Math.max(68, 90 - i * 3),
            });
          }
        }
        const primaryCombo = gradebookSummary.grade12ComboScore > 0 ? gradebookSummary.primaryComboCode : '';
        const prioritizePrimaryCombo = <T extends { combos: string[] }>(list: T[]): T[] => {
          if (!primaryCombo) return list;
          return [...list].sort((a, b) => {
            const aMatch = a.combos.includes(primaryCombo) ? 1 : 0;
            const bMatch = b.combos.includes(primaryCombo) ? 1 : 0;
            return bMatch - aMatch;
          });
        };

        const finalMergedRecs = prioritizePrimaryCombo(
          mergedRecs.length > 0 ? mergedRecs : rawMerged
        ).slice(0, 6);
        if (finalMergedRecs.length > 0) {
          setRecommendedMajors(finalMergedRecs);
          if (!selectedMajorKey) {
            setSelectedMajorKey(finalMergedRecs[0].key);
          }
        }
        setDiagnosisSource(isDeterministicFallback ? 'local' : 'ai');
        setDiagnosisModelLabel(
          isDeterministicFallback ? 'Bộ phân tích cục bộ (40/35/25)' : (aiRes.modelUsed || 'AI Proxy')
        );
      } else {
        const localRanked = rankMajorsByEvidence(
          activePool.map((c) => ({
            codeTT09: c.codeTT09,
            codeTT74: c.codeTT74,
            name: c.name,
            sector: c.sector,
            targetJobs: c.targetJobs,
            admissionsCombos: c.admissionsCombos || [],
          })),
          effectiveProfile && hasRiasecProfileVariation(effectiveProfile) ? effectiveProfile : null,
          `${careerInterests} ${careerStrengths}`.trim()
        );
        const primaryCombo = gradebookSummary.grade12ComboScore > 0 ? gradebookSummary.primaryComboCode : '';
        const fallbackAll = localRanked.map((item, idx) => {
          const matchedEntry = CAREER_CATALOG.find(
            (c) => c.codeTT09 === item.codeTT09 && c.name === item.name
          );
          const key = matchedEntry
            ? getSelectableMajorKey(matchedEntry)
            : `${item.codeTT09}__${item.name}`;
          const cat = resolveCatalogMajorByKey(key);
          return {
            key,
            name: item.name,
            codeTT09: item.codeTT09 || cat?.codeTT09 || '',
            reason: item.explanation || 'Phù hợp năng lực và sở thích đã khai báo.',
            combos: cat?.admissionsCombos || item.admissionsCombos || ['A00', 'D01'],
            matchScore: item.interestSimilarityIndex ?? Math.max(68, 91 - idx * 3),
          };
        });
        const fallbackLocal = (primaryCombo
          ? [...fallbackAll].sort((a, b) => {
              const aMatch = a.combos.includes(primaryCombo) ? 1 : 0;
              const bMatch = b.combos.includes(primaryCombo) ? 1 : 0;
              return bMatch - aMatch;
            })
          : fallbackAll
        ).slice(0, 6);
        setRecommendedMajors(fallbackLocal);
        if (fallbackLocal.length > 0 && !selectedMajorKey) {
          setSelectedMajorKey(fallbackLocal[0].key);
        }
        setDiagnosisSource('local');
        setDiagnosisModelLabel('Bộ phân tích cục bộ');
      }

      if (aiRes.success && (aiRes.diagnosis?.directAnswer || aiRes.diagnosis?.headline)) {
        setDiagnosisSummary(aiRes.diagnosis.directAnswer || aiRes.diagnosis.headline);
      } else {
        setDiagnosisSummary(
          `Đã tổng hợp hồ sơ ${canonicalHolland ? `Holland ${canonicalHolland}` : 'năng lực học tập'}${mbtiCode ? ` · MBTI ${mbtiCode}` : ''} · Dự báo điểm tổ hợp ${gradebookSummary.primaryComboCode}: ${gradebookSummary.grade12ComboScore}đ.`
        );
      }
    } finally {
      setIsDiagnosing(false);
    }
  };

  // Step 2: Valid combinations for selected major
  const validCombosForMajor = useMemo(() => {
    if (!currentMajor) return [];
    const recs = getMajorAdmissionRecords(
      currentMajor.isOfficialCode && /^\d{7}$/.test(currentMajor.codeTT09)
        ? currentMajor.codeTT09
        : currentMajor.name
    );
    const dataCombos = Array.from(new Set(recs.flatMap((r) => r.subject_combinations || []))).sort();
    return dataCombos.length > 0
      ? dataCombos
      : [...new Set<string>(currentMajor.admissionsCombos || ['A00', 'A01', 'D01'])].sort();
  }, [currentMajor]);

  const evaluatedCombos = useMemo(() => {
    if (!currentMajor) return [];
    return validCombosForMajor
      .map((code) => {
        const meta = VERIFIED_COMBINATIONS_219.find((c) => c.code === code);
        const subjects = meta?.subjects || ['Toán', 'Ngữ văn', 'Tiếng Anh'];
        let sum = 0;
        let filled = 0;
        const missingLabels: string[] = [];
        const subjectDetails = subjects.map((subLabel, idx) => {
          const key = mapComboSubjectToPortalKey(subLabel, idx, code);
          const rawVal = key
            ? key.startsWith('apt_')
              ? aptitudeScores[key]
              : latestSubjectScores[key]
            : undefined;
          const num = typeof rawVal === 'number' && Number.isFinite(rawVal) ? rawVal : null;
          if (num !== null) {
            sum += num;
            filled += 1;
          } else {
            missingLabels.push(subLabel);
          }
          return { label: subLabel, score: num };
        });
        const total = filled === 3 ? Math.round(sum * 100) / 100 : null;
        return {
          code,
          name: meta?.name || code,
          subjects,
          subjectDetails,
          total,
          filled,
          missingLabels,
        };
      })
      .sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
  }, [currentMajor, validCombosForMajor, latestSubjectScores, aptitudeScores]);

  const effectiveComboCode = useMemo(() => {
    if (selectedComboCode && validCombosForMajor.includes(selectedComboCode)) {
      return selectedComboCode;
    }
    return evaluatedCombos[0]?.code || validCombosForMajor[0] || '';
  }, [selectedComboCode, validCombosForMajor, evaluatedCombos]);

  useEffect(() => {
    if (!currentMajor) return;
    const nextDefault = evaluatedCombos[0]?.code || validCombosForMajor[0] || '';
    if (nextDefault && (!selectedComboCode || !validCombosForMajor.includes(selectedComboCode))) {
      setSelectedComboCode(nextDefault);
    }
  }, [currentMajor, validCombosForMajor, evaluatedCombos, selectedComboCode]);

  // Strict MOET TT 06/2026 Eligibility Evaluation
  const activeComboObj = useMemo(
    () => VERIFIED_COMBINATIONS_219.find((c) => c.code === effectiveComboCode),
    [effectiveComboCode]
  );

  const moetEligibility = useMemo(
    () =>
      evaluateMoetEligibility({
        scores: latestSubjectScores,
        aptitudeScores,
        comboSubjects: activeComboObj?.subjects,
        explicitComboScore: parsedExpectedScore,
      }),
    [latestSubjectScores, aptitudeScores, activeComboObj, parsedExpectedScore]
  );

  // Step 3: Manual "Gợi ý trường phù hợp" trigger
  const handleFetchUniversityRecs = async () => {
    if (!currentMajor) return;
    if (!moetEligibility.eligibleForUniversity) {
      setSchoolRecs([]);
      setSchoolRecsError(moetEligibility.warningMessage);
      return;
    }

    setIsLoadingSchools(true);
    setSchoolRecsError('');
    setSchoolLookupNotice(null);
    setSetupRecheckNote('');
    setSchoolFiltersDirty(false);
    try {
      const candidateScore =
        parsedExpectedScore ??
        evaluatedCombos.find((c) => c.code === effectiveComboCode)?.total ??
        gradebookSummary.grade12ComboScore;

      const res = await requestGeminiUniversityRecommendations({
        majorName: currentMajor.name,
        majorCode: currentMajor.codeTT09,
        comboCode: effectiveComboCode || validCombosForMajor[0] || 'A00',
        candidateScore: candidateScore > 0 ? candidateScore : undefined,
        scores: latestSubjectScores,
        aptitudeScores,
        comboSubjects: activeComboObj?.subjects,
        selectedRegions,
        selectedProvince: selectedProvinceFilter || undefined,
        maxTuition: maxTuitionMln,
        careerInterests,
        careerStrengths,
        careerWeaknesses,
        mbtiType: mbtiCode,
        estimatedExamRange: gradebookSummary.estimatedExamRange,
        grade12ComboScore: gradebookSummary.grade12ComboScore,
      });

      if (res.eligibleForUniversity === false && res.moetEligibility) {
        setSchoolRecs([]);
        setSchoolRecsError(res.moetEligibility.warningMessage);
        return;
      }

      const schoolErrCode = String(res.errorCode || '');
      if (schoolErrCode || res.error) {
        const isSetupBlock = schoolErrCode === 'AI_NOT_CONFIGURED' || schoolErrCode === 'AI_CREDITS_REQUIRED';
        if (isSetupBlock) setSetupBlocked(true);
        setSchoolLookupNotice({
          code: schoolErrCode || 'AI_FALLBACK',
          message:
            buildDiagnosisErrorNotice(schoolErrCode, res.errorProvider) ||
            res.error ||
            'Máy chủ phân tích trường chưa phản hồi. Đề xuất bên dưới do bộ đối chiếu CSDL cục bộ tạo.',
          provider: res.errorProvider,
        });
      }

      setSchoolRecs(res.schools || []);
      setSchoolRecsHeadline(
        res.headline || `Tìm thấy ${res.schools?.length || 0} trường phù hợp ngành ${currentMajor.name}`
      );
    } catch {
      setSchoolRecsError('Không thể tải gợi ý trường lúc này. Vui lòng thử lại.');
    } finally {
      setIsLoadingSchools(false);
    }
  };

  // Live Groq school research endpoint
  const handleLiveSchoolResearch = async (schoolCode: string) => {
    setLiveResearchingCode(schoolCode);
    setLiveResearchResult(null);
    try {
      const resp = await fetch('/api/admissions/research-school-profile', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          institutionCode: schoolCode,
          majorName: currentMajor?.name,
          comboCode: selectedComboCode,
        }),
      });
      const json = await resp.json();
      if (resp.ok && json?.data) {
        setLiveResearchResult({
          institutionCode: schoolCode,
          institutionName:
            AUDITED_INSTITUTIONS_300.find((u) => u.code === schoolCode)?.official_name || schoolCode,
          admissionsYear: json.data.admissionsYear || '2026',
          admissionsSummary:
            json.data.admissionMethods?.map((m: any) => `${m.name}: ${m.detail}`).join(' · ') ||
            'Đã truy xuất thông tin đề án chính thức.',
          admissionMethods: json.data.admissionMethods || [],
          sources: json.data.sources || [],
        });
      } else {
        setLiveResearchResult({
          institutionCode: schoolCode,
          institutionName:
            AUDITED_INSTITUTIONS_300.find((u) => u.code === schoolCode)?.official_name || schoolCode,
          admissionsYear: '2026',
          admissionsSummary: json?.error || 'Chưa cấu hình Groq API trên máy chủ để tìm kiếm trực tuyến.',
          admissionMethods: [],
          sources: [],
        });
      }
    } catch {
      setLiveResearchResult({
        institutionCode: schoolCode,
        institutionName: schoolCode,
        admissionsYear: '2026',
        admissionsSummary: 'Không thể kết nối máy chủ nghiên cứu trực tuyến.',
        admissionMethods: [],
        sources: [],
      });
    } finally {
      setLiveResearchingCode(null);
    }
  };

  // Step 4: Build 360° Future Panorama
  const buildOrRefreshPanorama = async (useDeepSeek = false) => {
    const score =
      parsedExpectedScore ??
      evaluatedCombos.find((c) => c.code === effectiveComboCode)?.total ??
      gradebookSummary.grade12ComboScore;
    const params = {
      studentName,
      mbtiType: mbtiCode || 'ENFP',
      riasecScores,
      careerInterests: careerInterests || currentMajor?.name || 'Công nghệ & Kinh tế',
      careerStrengths,
      careerWeaknesses,
      gradebookSummary,
      maxTuitionMln,
      selectedRegions,
      selectedProvince: selectedProvinceFilter || undefined,
      chosenMajorName: currentMajor?.name || 'Công nghệ thông tin',
      chosenMajorCode: currentMajor?.codeTT09,
      chosenComboCode: effectiveComboCode || validCombosForMajor[0] || 'A00',
      chosenScore: score > 0 ? score : 24,
      chosenSchoolName: selectedSchoolName || undefined,
      chosenSchoolCode: selectedSchoolCode || undefined,
      chosenTargetJob: selectedTargetJob || undefined,
      scores: latestSubjectScores,
      aptitudeScores,
    };

    if (!useDeepSeek) {
      setPanoramaReport(buildStructuredFuturePanorama(params));
      return;
    }

    setIsRefreshingPanorama(true);
    try {
      const aiPanorama = await requestDeepSeekFullPanoramaReport(params);
      setPanoramaReport(aiPanorama);
    } finally {
      setIsRefreshingPanorama(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'step-review' && dossierCode) {
      buildOrRefreshPanorama(false);
    }
  }, [
    activeTab,
    dossierCode,
    studentName,
    mbtiCode,
    riasecScores,
    careerInterests,
    careerStrengths,
    careerWeaknesses,
    gradebookSummary,
    maxTuitionMln,
    selectedRegions,
    selectedProvinceFilter,
    currentMajor,
    effectiveComboCode,
    parsedExpectedScore,
    selectedSchoolCode,
    selectedSchoolName,
    selectedTargetJob,
    latestSubjectScores,
    aptitudeScores,
  ]);

  useEffect(() => {
    if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
  }, [selectedMajorKey]);

  // Counselling page cross-link: jump back to the dossier block from step 1
  useEffect(() => {
    const onOpenDossier = () => {
      goToStep('step-interests');
      window.setTimeout(() => {
        document
          .getElementById('nx-interests')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    };
    window.addEventListener('nx-open-dossier', onOpenDossier);
    return () => window.removeEventListener('nx-open-dossier', onOpenDossier);
  }, []);

  const hollandLoaded = Object.values(riasecScores).some((v) => v > 0);
  const personalityLoaded = Boolean(mbtiCode);
  const interestsLoaded =
    Boolean(careerInterests.trim() || careerStrengths.trim() || careerWeaknesses.trim()) ||
    selectedWorkValues.length > 0;
  const scoresLoaded = Object.keys(latestSubjectScores).length > 0 || parsedExpectedScore !== null;

  const targetJobsList = useMemo(
    () => (currentMajor ? getTargetJobsForMajor(currentMajor) : []),
    [currentMajor]
  );

  const printScoreText =
    parsedExpectedScore !== null
      ? `${formatScore2(parsedExpectedScore)}đ/30`
      : evaluatedCombos.find((c) => c.code === effectiveComboCode)?.total != null
        ? `${formatScore2(evaluatedCombos.find((c) => c.code === effectiveComboCode)?.total)}đ/30`
        : gradebookSummary.grade12ComboScore > 0
          ? `${formatScore2(gradebookSummary.grade12ComboScore)}đ/30`
          : 'Chưa nhập';

  const completedStepsCount = [
    hollandLoaded,
    personalityLoaded,
    interestsLoaded,
    scoresLoaded,
    Boolean(dossierCode),
  ].filter(Boolean).length;

  return (
    <>
      <PrintDossierSheet
        studentName={studentName}
        gradeLevel={gradeLevel}
        dossierCode={dossierCode}
        issuedAt={dossierIssuedAt}
        hollandCode={formatCanonicalHollandCode(riasecScores, 3)}
        mbtiCode={mbtiCode}
        mbtiTitle={mbtiMeta?.title}
        majorName={currentMajor?.name}
        majorCodeTT09={currentMajor?.codeTT09}
        comboCode={effectiveComboCode}
        projectedScoreText={printScoreText}
        targetJob={selectedTargetJob}
        eligibleForUniversity={moetEligibility.eligibleForUniversity}
        eligibilityNote={
          moetEligibility.eligibleForUniversity
            ? 'Đủ điều kiện tham gia xét tuyển theo Thông tư 06/2026/TT-BGDĐT.'
            : moetEligibility.warningMessage
        }
        recommendedMajors={recommendedMajors}
        schoolRecs={schoolRecs}
        panoramaReport={panoramaReport}
      />
      <section aria-label="Cổng Chẩn đoán 5 bước chọn ngành và trường" className="space-y-6 no-print">
      <SectionHeader
        title="CỔNG CỐ VẤN TUYỂN SINH · 5 BƯỚC ĐỊNH HƯỚNG"
        subtitle="Holland → Tính cách → Sở thích → Điểm THPT / Học bạ → Tổng hợp & Gợi ý 6 trường phù hợp."
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[2px] border border-brand-tint bg-surface-tint text-brand-deep text-[11px] font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Đã nạp:{' '}
                <span className="tabular-nums">
                  {completedStepsCount}/5
                </span>{' '}
                bước
              </span>
            </span>
            <button
              type="button"
              onClick={handleResetDossier}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Làm mới hồ sơ</span>
            </button>
          </div>
        }
      />

      {/* Progress rail: Holland → Tính cách → Sở thích → Điểm → Tổng hợp */}
      <div className="space-y-3">
        <ol className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-2.5">
          {GUIDANCE_STEPS.map((step, idx) => {
            const active = activeTab === step.id;
            const done =
              step.id === 'step-holland'
                ? hollandLoaded
                : step.id === 'step-personality'
                  ? personalityLoaded
                  : step.id === 'step-interests'
                    ? interestsLoaded
                    : step.id === 'step-scores'
                      ? scoresLoaded
                      : Boolean(dossierCode);
            return (
              <li key={step.id}>
                <button
                  type="button"
                  onClick={() => goToStep(step.id)}
                  aria-current={active ? 'step' : undefined}
                  className={`nx-card h-full w-full px-3.5 py-3 rounded-[2px] border text-left cursor-pointer flex items-center gap-3 transition-colors ${
                    active
                      ? 'border-brand bg-surface-tint'
                      : 'border-[#D8DDE2] bg-white hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center font-mono text-xs font-extrabold ${
                      active
                        ? 'bg-brand text-white'
                        : done
                          ? 'bg-[#DCFCE7] text-[#166534]'
                          : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {done && !active ? (
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      step.num
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#64748B]">
                      Bước {idx + 1}/5
                    </span>
                    <span
                      className={`block text-sm font-extrabold leading-snug truncate ${
                        active ? 'text-brand-deep' : 'text-[#0F172A]'
                      }`}
                    >
                      {step.title}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={activeTab === 'step-holland'}
            onClick={() => {
              const idx = GUIDANCE_STEPS.findIndex((s) => s.id === activeTab);
              if (idx > 0) goToStep(GUIDANCE_STEPS[idx - 1].id);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs sm:text-sm font-bold text-[#475569] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Bước trước
          </button>
          <span className="text-xs font-semibold text-[#64748B]">
            Bước {GUIDANCE_STEPS.findIndex((s) => s.id === activeTab) + 1}/5 · tự lưu trên máy
          </span>
          <div className="flex items-center gap-2">
            {activeTab !== 'step-review' && (
              <button
                type="button"
                onClick={() => {
                  const idx = GUIDANCE_STEPS.findIndex((s) => s.id === activeTab);
                  if (idx < GUIDANCE_STEPS.length - 1) goToStep(GUIDANCE_STEPS[idx + 1].id);
                }}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-xs sm:text-sm font-bold text-[#475569] cursor-pointer"
              >
                Bỏ qua
              </button>
            )}
            <button
              type="button"
              disabled={activeTab === 'step-review'}
              onClick={() => {
                const idx = GUIDANCE_STEPS.findIndex((s) => s.id === activeTab);
                if (idx < GUIDANCE_STEPS.length - 1) goToStep(GUIDANCE_STEPS[idx + 1].id);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-brand-deep text-white hover:opacity-95 text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Bước tiếp →
            </button>
          </div>
        </div>
      </div>

      {/* Strict MOET TT 06/2026 Floor / Failing-Score Alert */}
      {!moetEligibility.eligibleForUniversity && (
        <div
          role="alert"
          className="rounded-[2px] border-2 border-[#FCA5A5] bg-[#FEE2E2] p-4 sm:p-5 text-[#991B1B] space-y-2"
        >
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <div className="font-extrabold text-sm">{moetEligibility.warningTitle}</div>
              <p className="text-xs leading-relaxed">{moetEligibility.warningMessage}</p>
              <p className="text-xs font-semibold">{moetEligibility.alternativePathHint}</p>
              <div className="pt-1 flex flex-wrap gap-2">
                {onNavigateToPathways && (
                  <button
                    type="button"
                    onClick={onNavigateToPathways}
                    className="px-3.5 py-1.5 rounded-[2px] bg-[#991B1B] text-white font-bold text-xs cursor-pointer hover:opacity-90"
                  >
                    Xem Lộ trình Cao đẳng Thực hành &amp; Nghề →
                  </button>
                )}
                {onOpenAIChat && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenAIChat('Điểm của em đang dưới ngưỡng 15,0 hoặc có môn liệt, hãy tư vấn lộ trình ôn thi hoặc Cao đẳng thực hành phù hợp.')
                    }
                    className="px-3.5 py-1.5 rounded-[2px] border border-[#991B1B] bg-white text-[#991B1B] font-bold text-xs cursor-pointer hover:bg-[#FEF2F2]"
                  >
                    Hỏi Cố vấn AI phương án dự phòng
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      <StepTransition stepId={activeTab} direction={stepDirection}>
      {/* ==================== STEP 1 lobby: choose input method ==================== */}
      {activeTab === 'step-holland' && hollandMethod === null && (
        <StepEntryPrompt
          title="Bước 1 · Mật mã Holland (RIASEC)"
          subtitle="Chọn 1 trong 2 cách để đo 6 trục sở thích nghề nghiệp, hoặc bấm Bỏ qua ở thanh trên."
          columns={2}
          options={[
            {
              key: 'quiz',
              eyebrow: 'Lựa chọn 01 · Chuẩn O*NET',
              title: '60 câu hỏi Holland',
              desc: 'Khảo sát 60 câu để đo 6 nhóm R-I-A-S-E-C.',
              cta: 'Mở 60 câu hỏi',
              icon: BookOpen,
              onSelect: () => setHollandMethod('quiz'),
            },
            {
              key: 'manual',
              eyebrow: 'Lựa chọn 02 · Nhanh 15 giây',
              title: 'Tự chỉnh trên lục giác',
              desc: 'Kéo trực tiếp 6 đỉnh 0–100 trên biểu đồ theo cảm nhận.',
              cta: 'Kéo lục giác',
              icon: Compass,
              onSelect: () => setHollandMethod('manual'),
            },
          ]}
        />
      )}

      {/* ==================== STEP 2 lobby: 3 cách xác định MBTI ==================== */}
      {activeTab === 'step-personality' && personalityMethod === null && (
        <StepEntryPrompt
          title="Bước 2 · Xác định nhóm tính cách MBTI"
          subtitle="Chọn 1 trong 3 cách. Bạn có thể quay lại hoặc bỏ qua bằng thanh điều hướng bên trên."
          options={[
            {
              key: 'axes',
              eyebrow: 'Cách 1 · 4 trục',
              title: 'Tự phân biệt 4 trục',
              desc: 'Chọn nhanh từng cặp E/I · S/N · T/F · J/P có mô tả rõ ràng.',
              cta: 'Chọn 4 trục',
              icon: Split,
              onSelect: () => setPersonalityMethod('axes'),
            },
            {
              key: 'quiz',
              eyebrow: 'Cách 2 · 12 câu',
              title: 'Bài kiểm tra 12 câu',
              desc: '12 tình huống thực tế, hệ thống chấm tự động ra mã MBTI.',
              cta: 'Làm 12 câu',
              icon: ClipboardList,
              onSelect: () => setPersonalityMethod('quiz'),
            },
            {
              key: 'pick16',
              eyebrow: 'Cách 3 · Đã biết mã',
              title: 'Chọn trong 16 nhóm',
              desc: 'Chọn sẵn mã của bạn (ESTP, INTJ, ESFJ…) nếu đã từng làm trắc nghiệm.',
              cta: 'Chọn mã MBTI',
              icon: Search,
              onSelect: () => setPersonalityMethod('pick16'),
            },
          ]}
        />
      )}

      {activeTab === 'step-personality' && personalityMethod !== null && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setPersonalityMethod(null)}
            className="px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[11px] font-bold text-[#475569] cursor-pointer"
          >
            Đổi cách nhập
          </button>
        </div>
      )}

      {/* ==================== STEP 3: INTERESTS (tách khỏi tính cách & điểm) ==================== */}
      {activeTab === 'step-interests' && (
        <div className="space-y-6">
          <div
            id="nx-interests"
            className="rounded-[2px] border border-hairline bg-white p-5 sm:p-6 space-y-5 text-sm scroll-mt-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
              <h3 className="text-base font-extrabold text-brand-deep uppercase">
                3.1. Sở thích, thế mạnh &amp; giá trị nghề nghiệp
              </h3>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="font-bold text-[#0F172A]">Ngành quan tâm (tùy chọn):</label>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                  <input
                    type="text"
                    value={majorQuickFilter}
                    onChange={(e) => setMajorQuickFilter(e.target.value)}
                    placeholder="Lọc nhanh tên ngành / mã TT 09..."
                    aria-label="Lọc nhanh ngành"
                    className="w-full pl-8 pr-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-[#F8FAFC] text-xs sm:text-sm text-[#0F172A]"
                  />
                </div>
              </div>
              <select
                value={selectedMajorKey}
                onChange={(e) => setSelectedMajorKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
              >
                <option value="">-- Chưa chọn / để hệ thống gợi ý --</option>
                {CAREER_CATALOG.filter((m) => {
                  const q = majorQuickFilter.trim().toLowerCase();
                  if (!q) return true;
                  return m.name.toLowerCase().includes(q) || m.codeTT09.toLowerCase().includes(q);
                }).map((m) => {
                  const key = getSelectableMajorKey(m);
                  return (
                    <option key={key} value={key}>
                      {m.name} ({m.codeTT09})
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-bold text-[#0F172A] mb-1.5">Sở thích nghề nghiệp:</label>
                <input
                  type="text"
                  value={careerInterests}
                  onChange={(e) => setCareerInterests(e.target.value)}
                  placeholder="VD: Công nghệ AI, Tâm lý học..."
                  className="w-full px-3.5 py-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0F172A] mb-1.5">Thế mạnh học tập:</label>
                <input
                  type="text"
                  value={careerStrengths}
                  onChange={(e) => setCareerStrengths(e.target.value)}
                  placeholder="VD: Tư duy Toán, giao tiếp..."
                  className="w-full px-3.5 py-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block font-bold text-[#0F172A] mb-1.5">Điểm yếu cần tránh:</label>
                <input
                  type="text"
                  value={careerWeaknesses}
                  onChange={(e) => setCareerWeaknesses(e.target.value)}
                  placeholder="VD: Ngại đám đông, yếu Anh..."
                  className="w-full px-3.5 py-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm text-[#0F172A]"
                />
              </div>
            </div>

            <div>
              <div className="font-bold text-[#0F172A] mb-2">Giá trị nghề nghiệp ưu tiên:</div>
              <div className="flex flex-wrap gap-2">
                {WORK_VALUES_6.map((val) => {
                  const selected = selectedWorkValues.includes(val.id);
                  return (
                    <button
                      key={val.id}
                      type="button"
                      onClick={() =>
                        setSelectedWorkValues((prev) =>
                          prev.includes(val.id) ? prev.filter((x) => x !== val.id) : [...prev, val.id]
                        )
                      }
                      className={`px-3.5 py-2 rounded-[2px] border text-xs sm:text-sm font-semibold cursor-pointer ${
                        selected
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                      }`}
                    >
                      {val.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ==================== STEP 1: HOLLAND ==================== */}
      {activeTab === 'step-holland' && hollandMethod !== null && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                1.1. Định vị Holland trên lục giác
              </h3>
              <p className="mt-0.5 text-[11px] text-[#475569]">
                {hollandMethod === 'quiz'
                  ? 'Trả lời 60 câu, hệ thống tự điền 6 trục. Bạn vẫn kéo chỉnh lại được.'
                  : 'Kéo trực tiếp trên lục giác hoặc dùng nút − / + cho từng trục.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHollandMethod(null)}
              className="px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[11px] font-bold text-[#475569] cursor-pointer"
            >
              Đổi cách nhập
            </button>
          </div>

          {hollandMethod === 'quiz' && (
            <RiasecAssessment
              onProfileChange={(prof) => {
                setRiasecProfile(prof);
                if (prof) setRiasecScores(prof.scores);
              }}
            />
          )}

          <HollandHexagonRadar
            scores={riasecScores}
            interactive
            onChangeScore={(code, score) =>
              setRiasecScores((prev) => ({ ...prev, [code]: score }))
            }
            title="Mật mã Holland của bạn"
            subtitle="Kéo đỉnh hoặc chạm vào trục bất kỳ để chỉnh 0–100."
          />
        </div>
      )}

      {/* ==================== STEP 2a: 4 AXES ==================== */}
      {activeTab === 'step-personality' && personalityMethod === 'axes' && (
        <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
            <h3 className="text-sm font-extrabold text-brand-deep uppercase">
              2.2. Tự phân biệt 4 trục đối cực
            </h3>
            <span className="px-2.5 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono font-bold">
              {mbtiPoleCode
                ? `Kết quả: ${mbtiPoleCode}`
                : mbtiCode
                  ? `Hiện tại: ${mbtiCode} (${Object.values(mbtiPoles).filter(Boolean).length}/4 trục)`
                  : `Đã chọn ${Object.values(mbtiPoles).filter(Boolean).length}/4 trục`}
            </span>
          </div>
          <p className="text-[11px] text-[#475569]">
            Chọn 1 trong 2 cực ở mỗi trục — bấm lại để bỏ chọn. Trục nào chưa chọn sẽ được coi là
            chưa xác định.
          </p>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {MBTI_DICHOTOMY_AXES.map((axis) => {
              const pick = mbtiPoles[axis.axisId];
              return (
                <div
                  key={axis.axisId}
                  className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-3 space-y-2"
                >
                  <div className="font-bold text-brand-deep">{axis.axisTitle}</div>
                  <p className="text-[11px] leading-snug text-[#475569]">{axis.questionFocus}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {(['A', 'B'] as const).map((poleKey) => {
                      const pole = poleKey === 'A' ? axis.poleA : axis.poleB;
                      const selected = pick === poleKey;
                      return (
                        <button
                          key={poleKey}
                          type="button"
                          aria-pressed={selected}
                          onClick={() =>
                            setMbtiPoles((prev) => ({
                              ...prev,
                              [axis.axisId]: selected ? undefined : poleKey,
                            }))
                          }
                          className={`text-left p-2.5 rounded-[2px] border text-[11px] font-bold cursor-pointer transition-colors ${
                            selected
                              ? 'bg-brand text-white border-brand'
                              : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                          }`}
                        >
                          {pole.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          {mbtiPoleCode && mbtiMeta && (
            <div className="rounded-[2px] border border-brand bg-surface-tint px-3.5 py-2.5">
              <span className="font-mono font-extrabold text-brand-deep">{mbtiPoleCode}</span>
              <span className="ml-2 font-bold text-[#0F172A]">{mbtiMeta.title}</span>
              <span className="ml-2 text-[#475569]">· {mbtiMeta.archetype}</span>
            </div>
          )}
        </div>
      )}

      {/* ==================== STEP 2b: PICK 16 ==================== */}
      {activeTab === 'step-personality' && personalityMethod === 'pick16' && (
        <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-3 text-xs">
          <div className="border-b border-hairline pb-2">
            <h3 className="text-sm font-extrabold text-brand-deep uppercase">
              2.3. Chọn nhanh trong 16 nhóm MBTI
            </h3>
            <p className="mt-0.5 text-[11px] text-[#475569]">
              Dành cho bạn đã biết mã tính cách của mình từ một bài trắc nghiệm trước đó.
            </p>
          </div>
          <label className="block font-semibold text-[#475569]" htmlFor="nx-mbti-pick">
            Nhóm tính cách của bạn
          </label>
          <select
            id="nx-mbti-pick"
            value={mbtiPickedCode}
            onChange={(e) => setMbtiPickedCode(e.target.value)}
            className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
          >
            <option value="">-- Chọn 1 trong 16 nhóm --</option>
            {Object.values(MBTI_PROFILES_CATALOG).map((profile) => (
              <option key={profile.code} value={profile.code}>
                {profile.code} — {profile.title}
              </option>
            ))}
          </select>
          {mbtiMeta && (
            <div className="rounded-[2px] border border-brand bg-surface-tint px-3.5 py-2.5 space-y-1">
              <div className="font-mono font-extrabold text-brand-deep text-sm">{mbtiMeta.code}</div>
              <div className="font-bold text-[#0F172A]">{mbtiMeta.title}</div>
              <div className="text-[11px] text-[#475569]">
                {mbtiMeta.archetype} · {mbtiMeta.summary}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================== STEP 2c: 12-QUESTION QUIZ ==================== */}
      {activeTab === 'step-personality' && personalityMethod === 'quiz' && (
        <div className="space-y-6">
          {/* 1.3 MBTI 12-Question Assessment (Titles Only) */}
          <div className="rounded-[2px] border border-hairline bg-white overflow-hidden text-xs">
            <div className="px-4 sm:px-5 py-3 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 border-b border-hairline">
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
2.1. Trắc nghiệm xu hướng tính cách MBTI (12 câu ngắn)
              </h3>
              <span className="px-2.5 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono font-bold">
                {mbtiEval.isComplete
                  ? `Kết quả: ${mbtiCode} (${mbtiMeta?.title || ''})`
                  : mbtiCode
                    ? `Tạm tính: ${mbtiCode} (${Object.keys(mbtiAnswers).length}/12 câu)`
                    : `Đã chọn ${Object.keys(mbtiAnswers).length}/12 câu`}
              </span>
            </div>

            <div className="border-b border-hairline overflow-hidden bg-[#F8FAFC]">
              <div className="grid grid-cols-2 sm:grid-cols-4 -mr-[1px] -mb-[1px]">
              {MBTI_DICHOTOMY_AXES.map((axis) => (
                <div key={axis.axisId} className="px-3 py-2 border-r border-b border-hairline">
                  <div className="font-bold text-brand-deep">{axis.axisTitle}</div>
                  <div className="flex justify-between gap-1 text-[11px] text-[#475569] mt-0.5">
                    <span>{axis.poleA.name}</span>
                    <span>{axis.poleB.name}</span>
                  </div>
                </div>
              ))}
              </div>
            </div>

            <div className="overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-2 -mr-[1px] -mb-[1px]">
              {MBTI_ASSESSMENT_QUESTIONS_12.map((q) => {
                const chosen = mbtiAnswers[q.id];
                return (
                  <div key={q.id} className="p-3.5 border-r border-b border-hairline space-y-2">
                    <div className="font-semibold text-[#0F172A]">{q.scenario}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => setMbtiAnswers((prev) => ({ ...prev, [q.id]: 'A' }))}
                        className={`p-2 rounded-[2px] border text-left text-[11px] font-medium cursor-pointer ${
                          chosen === 'A'
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                        }`}
                      >
                        A. {q.optionA.text}
                      </button>
                      <button
                        type="button"
                        onClick={() => setMbtiAnswers((prev) => ({ ...prev, [q.id]: 'B' }))}
                        className={`p-2 rounded-[2px] border text-left text-[11px] font-medium cursor-pointer ${
                          chosen === 'B'
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                        }`}
                      >
                        B. {q.optionB.text}
                      </button>
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          </div>

        </div>
      )}

      {/* ==================== STEP 4: SCORES (Dual THPT + Học bạ checkboxes) ==================== */}
      {activeTab === 'step-scores' && (
        <div className="space-y-5 text-sm">
          <div className="rounded-[2px] border border-hairline bg-[#F8FAFC] p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-extrabold text-brand-deep uppercase tracking-wide">
                Chế độ nhập điểm:
              </span>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] border border-[#CBD5E1] bg-white font-bold text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useThptMode}
                  onChange={(e) => {
                    const next = e.target.checked;
                    if (!next && !useHocBaMode) setUseHocBaMode(true);
                    setUseThptMode(next);
                  }}
                  className="w-4 h-4 accent-brand"
                />
                <span>Điểm thi THPT</span>
              </label>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[2px] border border-[#CBD5E1] bg-white font-bold text-[#0F172A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={useHocBaMode}
                  onChange={(e) => {
                    const next = e.target.checked;
                    if (!next && !useThptMode) setUseThptMode(true);
                    setUseHocBaMode(next);
                  }}
                  className="w-4 h-4 accent-brand"
                />
                <span>Điểm Học bạ (6 HK)</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleFillSampleStep4Scores}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border border-brand-tint bg-surface-tint hover:bg-surface-subhead text-brand-deep text-xs font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Điền mẫu nhanh</span>
              </button>
              <button
                type="button"
                onClick={handleClearAllStep4Scores}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[2px] border border-[#FCA5A5] bg-white hover:bg-[#FEF2F2] text-[#991B1B] text-xs font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Xóa tất cả điểm</span>
              </button>
            </div>
          </div>

          {useThptMode && (
            <div className="rounded-[2px] border border-hairline bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
                <h3 className="text-base font-extrabold text-brand-deep uppercase">
                  4.1. Điểm thi tốt nghiệp THPT
                </h3>
                <span className="px-3 py-1 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono text-xs sm:text-sm font-bold">
                  {gradebookSummary.grade12ComboScore > 0
                    ? `Tổ hợp cao nhất: ${gradebookSummary.primaryComboCode} (${formatScore2(gradebookSummary.grade12ComboScore)}đ)`
                    : parsedExpectedScore !== null
                      ? `Tổng dự kiến: ${formatScore2(parsedExpectedScore)}đ / 30`
                      : 'Nhập điểm môn hoặc tổng 3 môn'}
                </span>
              </div>

              {Object.keys(step4Errors).length > 0 && (
                <div role="alert" className="p-3 rounded-[2px] border border-[#FCA5A5] bg-[#FEF2F2] text-xs font-semibold text-[#991B1B]">
                  {Object.values(step4Errors)[0]}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                {CULTURAL_SUBJECTS_META.filter(
                  (subj) =>
                    showThptExtraLangs ||
                    !/^n\d|russian|french|chinese|german|japanese|korean/i.test(subj.key)
                ).map((subj) => {
                  const val = thptSubjectScores[subj.key];
                  const fieldKey = `thpt:${subj.key}`;
                  const hasErr = Boolean(step4Errors[fieldKey]);
                  return (
                    <div
                      key={`thpt-${subj.key}`}
                      className={`p-2.5 rounded-[2px] border ${
                        hasErr ? 'border-[#FCA5A5] bg-[#FEF2F2]' : 'border-[#D8DDE2] bg-[#F8FAFC]'
                      }`}
                    >
                      <label className="block text-xs font-bold text-[#0F172A] mb-1 truncate">
                        {subj.label}
                      </label>
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label={`Điểm thi THPT ${subj.label}`}
                        value={scoreDrafts[fieldKey] ?? (val === '' || val === undefined ? '' : String(val))}
                        onChange={(e) => handleThptSubjectChange(subj.key, e.target.value, subj.label)}
                        onBlur={() => handleDecimalScoreBlur(fieldKey)}
                        placeholder="0–10"
                        className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-semibold tabular-nums"
                      />
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowThptExtraLangs((prev) => !prev)}
                  className="text-brand font-bold hover:underline cursor-pointer text-xs sm:text-sm"
                >
                  {showThptExtraLangs
                    ? 'Ẩn 6 ngoại ngữ mở rộng'
                    : '+ Hiện thêm 6 ngoại ngữ (Nga, Pháp, Trung, Đức, Nhật, Hàn)'}
                </button>
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-[#475569]">Hoặc nhập nhanh tổng 3 môn:</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    aria-label="Tổng điểm thi THPT 3 môn"
                    value={expectedScoreInput}
                    onChange={(e) => setExpectedScoreInput(e.target.value)}
                    onBlur={handleExpectedScoreBlur}
                    placeholder="VD: 24.5"
                    className="w-32 px-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {useHocBaMode && (
            <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white">
              <div className="px-5 py-3 bg-brand text-white flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
                  4.2. Bảng điểm Học bạ THPT (6 học kỳ)
                </span>
                <span className="font-mono text-xs sm:text-sm bg-white/15 px-3 py-1 rounded-[2px] font-bold">
                  {gradebookSummary.grade12ComboScore > 0
                    ? `${gradebookSummary.primaryComboCode} (${formatScore2(gradebookSummary.grade12ComboScore)}đ)`
                    : 'Chờ nhập đủ 3 môn'}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="nx-portal-table">
                  <thead>
                    <tr>
                      <th className="text-sm">Môn học</th>
                      {SEMESTER_LABELS.map((sem) => (
                        <th key={sem.key} className="text-center w-20 text-xs">
                          {sem.shortLabel}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CULTURAL_SUBJECTS_META.filter(
                      (subj) => showExtraLangs || !/^n\d|russian|french|chinese|german|japanese|korean/i.test(subj.key)
                    ).map((subj) => (
                      <tr key={subj.key}>
                        <td className="font-bold text-sm text-[#0F172A] whitespace-nowrap">{subj.label}</td>
                        {SEMESTER_LABELS.map((sem) => {
                          const rawVal = gradebook[subj.key]?.[sem.key];
                          const cellKey = `hb:${subj.key}:${sem.key}`;
                          const hasErr = Boolean(step4Errors[cellKey]);
                          return (
                            <td key={sem.key} className="text-center">
                              <input
                                type="text"
                                inputMode="decimal"
                                aria-label={`${subj.label} ${sem.shortLabel}`}
                                value={scoreDrafts[cellKey] ?? (rawVal === '' || rawVal === undefined ? '' : String(rawVal))}
                                onChange={(e) =>
                                  handleGradeCellChange(subj.key, sem.key, e.target.value, `${subj.label} (${sem.shortLabel})`)
                                }
                                onBlur={() => handleDecimalScoreBlur(cellKey)}
                                placeholder="—"
                                className={`w-16 px-2 py-1.5 text-center rounded-[2px] border bg-white font-mono text-sm tabular-nums ${
                                  hasErr ? 'border-[#DC2626] bg-[#FEF2F2]' : 'border-[#CBD5E1]'
                                }`}
                              />
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-3 bg-[#F8FAFC] border-t border-hairline flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowExtraLangs((prev) => !prev)}
                  className="text-brand font-bold hover:underline cursor-pointer text-xs sm:text-sm"
                >
                  {showExtraLangs ? 'Ẩn ngoại ngữ N2–N7' : '+ Hiện thêm ngoại ngữ N2–N7 (Nga, Pháp, Trung, Đức, Nhật, Hàn)'}
                </button>
              </div>
            </div>
          )}

          {/* Aptitude subjects shared cleanly for both THPT & Học bạ */}
          <div className="p-5 rounded-[2px] bg-[#F8FAFC] border border-hairline space-y-3">
            <div className="font-bold text-brand-deep text-sm">
              Điểm môn Năng khiếu (nếu xét Khối H, V, N, M, T, R, S):
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {APTITUDE_SUBJECTS_METADATA.map((subject) => {
                const aptKey = `apt:${subject.key}`;
                const hasErr = Boolean(step4Errors[aptKey]);
                const rawApt = aptitudeScores[subject.key];
                return (
                  <div
                    key={subject.key}
                    className={`p-2.5 rounded-[2px] border ${
                      hasErr ? 'border-[#FCA5A5] bg-[#FEF2F2]' : 'border-hairline bg-white'
                    }`}
                  >
                    <label className="block text-xs font-semibold text-[#475569] truncate" title={subject.label}>
                      {subject.label}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={scoreDrafts[aptKey] ?? (rawApt === '' || rawApt === undefined ? '' : String(rawApt))}
                      onChange={(e) => handleAptitudeChange(subject.key, e.target.value, subject.label)}
                      onBlur={() => handleDecimalScoreBlur(aptKey)}
                      placeholder="0–10"
                      className="w-full mt-1 px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] font-mono text-sm tabular-nums"
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ==================== STEP 5: REVIEW → ISSUE DOSSIER ==================== */}
      {activeTab === 'step-review' && (
        <DossierReviewPanel
          studentName={studentName}
          onNameChange={setStudentName}
          gradeLevel={gradeLevel}
          onGradeChange={setGradeLevel}
          hollandCode={formatCanonicalHollandCode(riasecScores, 3)}
          riasecScores={riasecScores}
          mbtiCode={mbtiCode}
          mbtiTitle={mbtiMeta?.title}
          mbtiPoles={mbtiPoleSummary}
          interests={careerInterests}
          strengths={careerStrengths}
          weaknesses={careerWeaknesses}
          workValues={selectedWorkValues.map(
            (id) => WORK_VALUES_6.find((value) => value.id === id)?.label || id
          )}
          subjectCount={Object.keys(latestSubjectScores).length}
          primaryComboCode={gradebookSummary.primaryComboCode}
          grade12ComboScore={gradebookSummary.grade12ComboScore}
          expectedScoreInput={expectedScoreInput}
          eligibleForUniversity={moetEligibility.eligibleForUniversity}
          eligibilityNote={
            moetEligibility.eligibleForUniversity
              ? 'Đã đối soát ngưỡng 15,0 và điều kiện tốt nghiệp theo Thông tư 06/2026/TT-BGDĐT.'
              : moetEligibility.warningMessage
          }
          dossierCode={dossierCode}
          issuedAt={dossierIssuedAt}
          onIssue={handleIssueDossier}
          onJump={goToStep}
        />
      )}

      {/* ==================== STEP 5b: DIAGNOSIS sau khi cấp hồ sơ ==================== */}
      {activeTab === 'step-review' && Boolean(dossierCode) && (
        <div className="space-y-6">
          <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                  5.1 · Chẩn đoán hồ sơ &amp; gợi ý ngành – tổ hợp – trường
                </h3>
                <p className="mt-1 text-[11px] leading-relaxed text-[#475569]">
                  Hồ sơ {dossierCode} đã được cấp. Bấm nút phân tích khi bạn sẵn sàng — kết quả chỉ được
                  tạo khi bạn bấm.
                </p>
              </div>
              <div
                role="group"
                aria-label="Chọn nguồn AI cho chẩn đoán"
                className="flex flex-wrap items-center gap-1.5"
              >
                <span className="text-xs font-semibold text-[#475569] mr-1">Nguồn AI:</span>
                {(
                  [
                    { id: 'auto', label: 'Tự động (Groq)' },
                    { id: 'groq', label: 'Groq AI' },
                  ] as const
                ).map((opt) => {
                  const active = diagnosisProvider === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => changeDiagnosisProvider(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[32px] px-2.5 py-1 rounded-[2px] border border-hairline text-xs font-bold cursor-pointer transition-colors ${
                        active
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-surface-tint'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Step 1 Submit CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunDiagnosis}
              disabled={isDiagnosing || setupBlocked}
              title={
                setupBlocked
                  ? 'Đang tạm khóa: cần cấu hình API hoặc nạp credit rồi kiểm tra lại cấu hình.'
                  : undefined
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-brand hover:opacity-95 text-white font-bold text-xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isDiagnosing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Đang phân tích hồ sơ...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Phân tích &amp; Đề xuất Ngành phù hợp</span>
                </>
              )}
            </button>

            {currentMajor && (
              <button
                type="button"
                onClick={() => {
                                                      goToStep('step-review');
                  window.setTimeout(() => {
                    document
                      .getElementById('nx-step-university')
                      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }, 80);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] bg-brand-deep hover:opacity-95 text-white font-bold text-xs cursor-pointer"
              >
                <span>Xem tổ hợp &amp; trường cho {currentMajor.name}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {diagnosisError && renderServerNoticeBanner(diagnosisError, true)}
          {!diagnosisError && renderRecheckStatusNote()}

          {diagnosisSummary && (
            <div className="p-4 rounded-[2px] border border-brand-tint bg-surface-tint space-y-3 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="font-bold text-brand-deep flex-1">{diagnosisSummary}</div>
                {diagnosisSource && (
                  <span
                    className={`px-2 py-0.5 rounded-[2px] text-[10px] font-bold uppercase shrink-0 ${
                      diagnosisSource === 'ai'
                        ? 'bg-brand text-white'
                        : 'bg-white border border-hairline text-[#334155]'
                    }`}
                  >
                    {diagnosisSource === 'ai'
                      ? `AI trực tuyến · ${diagnosisModelLabel}`
                      : `Bộ phân tích cục bộ · ${diagnosisModelLabel || '40/35/25'}`}
                  </span>
                )}
              </div>
              {!moetEligibility.eligibleForUniversity && (
                <div className="p-2.5 rounded-[2px] border border-[#FCD34D] bg-[#FEF3C7] text-[#92400E] text-[11px] font-semibold">
                  {moetEligibility.warningTitle}: {moetEligibility.warningMessage} {moetEligibility.alternativePathHint}
                </div>
              )}
              {recommendedMajors.length > 0 && (
                <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
                  <div className="grid grid-cols-1 md:grid-cols-3 -mr-[1px] -mb-[1px]">
                  {recommendedMajors.map((maj) => {
                    const isPicked = currentMajor?.name === maj.name;
                    return (
                      <div
                        key={maj.key}
                        className={`p-3.5 border-r border-b border-hairline space-y-2 flex flex-col justify-between ${
                          isPicked ? 'bg-surface-tint' : 'bg-white'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div className="font-bold text-[#0F172A]">{maj.name}</div>
                            <span className="px-1.5 py-0.5 rounded-[2px] bg-surface-tint text-brand-deep font-mono font-bold text-[10px] shrink-0">
                              {maj.matchScore}%
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#475569]">
                            {/^\d{7}$/.test(maj.codeTT09) ? `Mã TT 09: ${maj.codeTT09} · ` : ''}
                            Tổ hợp: {maj.combos.slice(0, 4).join(', ')}
                          </div>
                          <p className="text-[11px] text-[#334155] line-clamp-2">{maj.reason}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMajorKey(maj.key);
                            goToStep('step-review');
                          }}
                          className="text-left text-brand-deep hover:underline font-bold text-[11px] cursor-pointer"
                        >
                          Dùng ngành này →
                        </button>
                      </div>
                    );
                  })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== STEP 5b: COMBINATION & SCORE ==================== */}
      {activeTab === 'step-review' && Boolean(dossierCode) && (
        <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                5.2 · Chọn tổ hợp môn &amp; mức điểm dự kiến
              </h3>
              <p className="text-[#475569] mt-0.5">
                Ngành đang chọn: <strong className="text-[#0F172A]">{currentMajor?.name || 'Chưa chọn ngành ở bước Sở thích'}</strong>
              </p>
            </div>
            {onNavigateToCombos && (
              <button
                type="button"
                onClick={onNavigateToCombos}
                className="text-xs font-bold text-brand hover:underline cursor-pointer"
              >
                Mở danh mục 350 tổ hợp →
              </button>
            )}
          </div>

          {!currentMajor ? (
            <EmptyStateBanner
              variant="empty"
              title="Bạn chưa chọn ngành ở bước Sở thích"
              description="Vui lòng chọn một ngành đào tạo ở bước Sở thích để hệ thống lọc danh sách tổ hợp xét tuyển hợp lệ."
              actionLabel="Quay lại bước Sở thích"
              onAction={() => goToStep('step-interests')}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label htmlFor="nx-wizard-combo-select" className="block font-semibold text-[#475569] mb-1">
                    Tổ hợp xét tuyển:
                  </label>
                  <select
                    id="nx-wizard-combo-select"
                    value={effectiveComboCode}
                    onChange={(e) => {
                      setSelectedComboCode(e.target.value);
                      if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                    }}
                    className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white font-mono text-xs font-bold"
                  >
                    {evaluatedCombos.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} ({c.subjects.join('–')}) {c.total !== null ? `· ${c.total}đ` : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">
                    Điểm 3 môn dự kiến (Thang 30):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={expectedScoreInput}
                    onChange={(e) => setExpectedScoreInput(e.target.value)}
                    onBlur={handleExpectedScoreBlur}
                    placeholder="VD: 24,5 (hoặc dùng điểm học bạ)"
                    className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">
                    Vị trí việc làm mục tiêu:
                  </label>
                  <select
                    value={selectedTargetJob}
                    onChange={(e) => setSelectedTargetJob(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-xs"
                  >
                    <option value="">-- Chọn vị trí việc làm mục tiêu --</option>
                    {targetJobsList.map((job) => (
                      <option key={job} value={job}>
                        {job}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => {
                      document
                        .getElementById('nx-step-university')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    disabled={!moetEligibility.eligibleForUniversity}
                    className="w-full py-2.5 px-4 rounded-[2px] bg-brand hover:opacity-95 text-white font-bold cursor-pointer disabled:opacity-50"
                  >
                    Xuống danh sách {ACTIVE_PRIMARY_INSTITUTION_COUNT} trường →
                  </button>
                </div>
              </div>

              <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
                {evaluatedCombos.map((c) => {
                  const isSelected = effectiveComboCode === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setSelectedComboCode(c.code);
                        if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                      }}
                      className={`p-3.5 border-r border-b border-hairline text-left cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-surface-tint border-l-[3px] border-l-brand'
                          : 'bg-white hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-[2px] bg-brand-deep text-white font-mono font-bold">
                          {c.code}
                        </span>
                        <span className="font-mono font-extrabold text-brand-deep tabular-nums">
                          {c.total !== null ? `${formatScore2(c.total)}đ` : 'Chờ nhập điểm'}
                        </span>
                      </div>
                      <div className="font-semibold text-[#0F172A] mt-1.5">
                        {c.subjects.join(' – ')}
                      </div>
                      <div className="text-[11px] text-[#475569] mt-1">
                        {c.subjectDetails.map((s) => `${s.label}: ${s.score ?? '—'}`).join(' · ')}
                      </div>
                    </button>
                  );
                })}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ==================== STEP 4c: UNIVERSITY RECOMMENDATIONS ==================== */}
      {activeTab === 'step-review' && Boolean(dossierCode) && (
        <div id="nx-step-university" className="space-y-4 text-xs scroll-mt-4">
          <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                  5.3 · Gợi ý 6 trường phù hợp (5 tiêu chuẩn + 1 mở rộng tính cách)
                </h3>
                <p className="text-[#475569] mt-0.5">
                  Ngành: <strong>{currentMajor?.name || 'Chưa chọn'}</strong> · Tổ hợp:{' '}
                  <strong>{effectiveComboCode || 'Tự động'}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={handleFetchUniversityRecs}
                disabled={isLoadingSchools || !currentMajor || !moetEligibility.eligibleForUniversity}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[2px] bg-brand hover:opacity-95 text-white font-bold cursor-pointer disabled:opacity-50"
              >
                {isLoadingSchools ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Đang tìm trường...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Gợi ý trường phù hợp</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">
                  Học phí tối đa ({maxTuitionMln} triệu/năm):
                </label>
                <input
                  type="range"
                  min={0}
                  max={120}
                  step={5}
                  value={maxTuitionMln}
                  onChange={(e) => {
                    setMaxTuitionMln(Number(e.target.value));
                    if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                  }}
                  className="w-full accent-brand"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Khu vực ưu tiên:</label>
                <div className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRegions(['BAC', 'TRUNG', 'NAM', 'DBSCL']);
                      setSelectedProvinceFilter('');
                      if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                    }}
                    className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-bold cursor-pointer ${
                      selectedRegions.length === 4 && !selectedProvinceFilter
                        ? 'bg-brand text-white border-brand'
                        : 'bg-white text-[#0F172A] border-[#CBD5E1]'
                    }`}
                  >
                    Cả nước
                  </button>
                  {(
                    [
                      { id: 'BAC', label: 'Bắc' },
                      { id: 'TRUNG', label: 'Trung' },
                      { id: 'NAM', label: 'Nam' },
                      { id: 'DBSCL', label: 'ĐBSCL' },
                    ] as const
                  ).map((reg) => {
                    const isAllMode = selectedRegions.length === 4 && !selectedProvinceFilter;
                    const active = !selectedProvinceFilter && selectedRegions.includes(reg.id);
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() => {
                          setSelectedProvinceFilter('');
                          setSelectedRegions((prev) => {
                            if (isAllMode) return [reg.id];
                            return prev.includes(reg.id)
                              ? prev.length > 1
                                ? prev.filter((x) => x !== reg.id)
                                : prev
                              : [...prev, reg.id];
                          });
                          if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                        }}
                        className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-bold cursor-pointer ${
                          active
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-[#0F172A] border-[#CBD5E1]'
                        }`}
                      >
                        {reg.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label htmlFor="nx-wizard-province-select" className="block font-semibold text-[#475569] mb-1">
                  Lọc theo tỉnh/thành (34 tỉnh mới):
                </label>
                <select
                  id="nx-wizard-province-select"
                  value={selectedProvinceFilter}
                  onChange={(e) => {
                    const prov = e.target.value;
                    setSelectedProvinceFilter(prov);
                    if (prov) {
                      setSelectedRegions(['BAC', 'TRUNG', 'NAM', 'DBSCL']);
                    }
                    if (schoolRecs.length > 0) setSchoolFiltersDirty(true);
                  }}
                  className="w-full px-3 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white text-xs font-semibold"
                >
                  <option value="">Cả nước (34 Tỉnh/Thành mới)</option>
                  {SORTED_PROVINCES_34.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {schoolRecsError && (
              <EmptyStateBanner
                variant="error"
                title="Không thể đề xuất trường"
                description={schoolRecsError}
                actionLabel={onNavigateToPathways ? 'Xem Lộ trình Cao đẳng / Nghề' : undefined}
                onAction={onNavigateToPathways}
              />
            )}

            {!schoolRecsError && schoolLookupNotice && renderServerNoticeBanner(schoolLookupNotice, false)}
            {!schoolRecsError && !schoolLookupNotice && renderRecheckStatusNote()}

            {!schoolRecsError && schoolRecs.length === 0 && !isLoadingSchools && (
              <EmptyStateBanner
                variant="empty"
                title="Nhấn 'Gợi ý trường phù hợp' để lọc danh sách trường"
                description="Hệ thống chỉ chạy đối chiếu khi bạn nhấn nút để tránh làm gián đoạn quá trình nhập điểm."
                actionLabel={currentMajor ? 'Gợi ý trường ngay' : 'Chọn ngành ở bước Sở thích'}
                onAction={currentMajor ? handleFetchUniversityRecs : () => goToStep('step-interests')}
              />
            )}

            {schoolRecs.length > 0 && (
              <div className="space-y-3">
                {schoolFiltersDirty && (
                  <div className="p-2.5 rounded-[2px] border border-[#FCD34D] bg-[#FFFBEB] text-[#92400E] flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold">
                      Bộ lọc tỉnh/khu vực, học phí hoặc tổ hợp đã thay đổi — bấm để cập nhật danh sách 6 trường mới.
                    </span>
                    <button
                      type="button"
                      onClick={handleFetchUniversityRecs}
                      disabled={isLoadingSchools}
                      className="px-3 py-1 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer disabled:opacity-50"
                    >
                      {isLoadingSchools ? 'Đang cập nhật...' : 'Cập nhật danh sách 6 trường'}
                    </button>
                  </div>
                )}
                <div className="font-bold text-brand-deep">{schoolRecsHeadline}</div>
                <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="nx-portal-table">
                      <thead>
                        <tr>
                          <th>Tầng</th>
                          <th>Trường Đại học</th>
                          <th>Địa điểm</th>
                          <th>Tổ hợp</th>
                          <th>Điểm chuẩn</th>
                          <th>Học phí</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schoolRecs.slice(0, 6).map((sch, idx) => {
                          const isTraitWildcard = idx === 5 || /Gợi ý mở rộng theo tính cách/i.test(sch.fitReason || '');
                          const isSaved = savedSchoolCodes.includes(sch.code);
                          const tierCls =
                            sch.tier === 'An toàn'
                              ? 'bg-[#DCFCE7] text-[#166534] border-[#86EFAC]'
                              : sch.tier === 'Vừa sức'
                                ? 'bg-surface-tint text-brand-deep border-brand-tint'
                                : 'bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]';
                          return (
                            <tr key={`${sch.code}-${sch.campusId || ''}`}>
                              <td>
                                <span className={`px-2 py-0.5 rounded-[2px] border text-[11px] font-bold ${tierCls}`}>
                                  {sch.tier}
                                </span>
                                {isTraitWildcard && (
                                  <span className="mt-1 block px-1.5 py-0.5 rounded-[2px] bg-[#FCE7F3] border border-[#F9A8D4] text-[#9D174D] text-[10px] font-bold">
                                    Hợp tính cách &amp; sở thích
                                  </span>
                                )}
                              </td>
                              <td>
                                <div className="font-bold text-brand-deep">
                                  [{sch.code}] {sch.name}
                                </div>
                              </td>
                              <td className="text-[#334155] whitespace-nowrap font-medium">
                                {sch.city || '—'}
                              </td>
                              <td className="font-mono font-bold text-brand-deep whitespace-nowrap">
                                {sch.appliedCombo || effectiveComboCode || '—'}
                              </td>
                              <td className="font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
                                {sch.benchmark > 0 ? sch.benchmark : 'Theo đề án'}
                              </td>
                              <td className="text-[#334155] whitespace-nowrap">
                                {sch.tuitionText || `${sch.estimatedTuitionMln} tr/năm`}
                              </td>
                              <td className="whitespace-nowrap space-x-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedSchoolCode(sch.code);
                                    setSelectedSchoolName(sch.name);
                                    addSavedSchool(sch.code);
                                    goToStep('step-review');
                                    window.setTimeout(() => {
                                      document
                                        .getElementById('nx-step-panorama')
                                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }, 80);
                                  }}
                                  className={`px-2.5 py-1 rounded-[2px] font-bold text-[11px] cursor-pointer ${
                                    isSaved
                                      ? 'bg-[#166534] text-white'
                                      : 'bg-brand text-white'
                                  }`}
                                >
                                  {isSaved ? 'Đã lưu trường ✓' : 'Chọn trường này'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleLiveSchoolResearch(sch.code)}
                                  disabled={liveResearchingCode === sch.code}
                                  className="px-2 py-1 rounded-[2px] border border-[#CBD5E1] bg-white hover:bg-surface-tint text-brand-deep font-semibold text-[11px] cursor-pointer"
                                >
                                  {liveResearchingCode === sch.code ? 'Đang tra...' : 'Tra cứu trực tuyến'}
                                </button>
                                {onSelectSchool && (
                                  <button
                                    type="button"
                                    onClick={() => onSelectSchool(sch.code, sch.campusId)}
                                    className="text-brand-deep font-semibold hover:underline text-[11px] cursor-pointer"
                                  >
                                    Hồ sơ trường
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {liveResearchResult && (
              <div className="p-4 rounded-[2px] border border-brand-tint bg-surface-tint space-y-2">
                <div className="font-bold text-brand-deep flex items-center gap-1.5">
                  <Globe className="w-4 h-4" aria-hidden="true" />
                  <span>
                    Kết quả đối soát trực tuyến: {liveResearchResult.institutionName} ({liveResearchResult.admissionsYear})
                  </span>
                </div>
                <p className="text-[#0F172A] leading-relaxed">{liveResearchResult.admissionsSummary}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== STEP 4d: 360 FUTURE PANORAMA ==================== */}
      <div id="nx-step-panorama" className="scroll-mt-4" />
      {activeTab === 'step-review' && Boolean(dossierCode) && panoramaReport && (
        <FuturePanoramaReportView
          report={panoramaReport}
          gradebookSummary={gradebookSummary}
          isRefreshingAI={isRefreshingPanorama}
          selectedSchoolCode={selectedSchoolCode}
          selectedSchoolName={selectedSchoolName}
          selectedMajorName={currentMajor?.name}
          selectedComboCode={effectiveComboCode}
          selectedTargetJob={selectedTargetJob}
          gradeLevel={gradeLevel}
          selectedWorkValues={selectedWorkValues}
          maxTuitionMln={maxTuitionMln}
          onOpenPathwaysHub={onNavigateToPathways}
          onOpenAIChat={onOpenAIChat}
          onRefreshWithDeepSeek={() => buildOrRefreshPanorama(true)}
          onSelectMajorByName={(mName) => {
            const found = resolveCatalogMajorByKey(mName);
            if (found) setSelectedMajorKey(getSelectableMajorKey(found));
          }}
          onSelectSchoolByCode={(code, campusId) => onSelectSchool?.(code, campusId)}
        />
      )}

      {activeTab !== 'step-review' && (() => {
        const currentStepHasData =
          activeTab === 'step-holland'
            ? hollandLoaded
            : activeTab === 'step-personality'
              ? personalityLoaded
              : activeTab === 'step-interests'
                ? interestsLoaded
                : scoresLoaded;
        const advanceNextStep = () => {
          const idx = GUIDANCE_STEPS.findIndex((s) => s.id === activeTab);
          if (idx < GUIDANCE_STEPS.length - 1) goToStep(GUIDANCE_STEPS[idx + 1].id);
        };
        return (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[2px] border border-dashed border-[#CBD5E1] bg-[#F8FAFC] px-3.5 py-2.5">
            <span className="text-[11px] text-[#475569]">
              {currentStepHasData
                ? 'Đã lưu dữ liệu ở bước này trên máy. Bấm Bước tiếp để chuyển sang phần sau.'
                : 'Chưa có dữ liệu ở bước này? Có thể bỏ qua và bổ sung sau — hồ sơ vẫn được lưu trên máy.'}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={advanceNextStep}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-[2px] bg-brand-deep text-white hover:opacity-95 text-xs font-bold cursor-pointer"
              >
                Bước tiếp →
              </button>
            </div>
          </div>
        );
      })()}
      </StepTransition>
      </section>
    </>
  );
};
