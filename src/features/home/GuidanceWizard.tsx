import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Compass,
  Globe,
  GraduationCap,
  Layers,
  Loader2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  CULTURAL_SUBJECTS_META,
  MBTI_ASSESSMENT_QUESTIONS_12,
  MBTI_DICHOTOMY_AXES,
  MBTI_PROFILES_CATALOG,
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
import {
  requestDeepSeekFullPanoramaReport,
  requestGeminiDossierDiagnosis,
  requestGeminiUniversityRecommendations,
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
import { useStudentSession } from '../../context/StudentSessionContext';
import { SectionHeader } from '../../ui/SectionHeader';
import { EmptyStateBanner } from '../../ui/EmptyStateBanner';
import { HollandHexagonRadar } from '../shared/HollandHexagonRadar';
import { RiasecAssessment } from '../shared/RiasecAssessment';
import { FuturePanoramaReportView } from './FuturePanoramaReportView';

export type GuidanceStepKey = 'tab-major' | 'tab-combo' | 'tab-university' | 'tab-domino';

interface GuidanceWizardProps {
  onSelectSchool?: (schoolCode: string) => void;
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
  const { selectMajor: syncSessionMajor, selectCombo: syncSessionCombo, setTargetScore: syncSessionScore } =
    useStudentSession();

  const savedDossier = useMemo(() => loadSavedStudentDossier(), []);

  const [activeTab, setActiveTab] = useState<GuidanceStepKey>('tab-major');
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
  const [showFullRiasecQuiz, setShowFullRiasecQuiz] = useState(false);

  const [mbtiAnswers, setMbtiAnswers] = useState<Record<number, 'A' | 'B'>>(
    savedDossier?.mbtiAnswers || {}
  );
  const mbtiEval = useMemo(() => evaluateMbtiAssessment(mbtiAnswers), [mbtiAnswers]);
  const mbtiCode = mbtiEval.isComplete ? mbtiEval.code : '';
  const mbtiMeta = mbtiCode ? MBTI_PROFILES_CATALOG[mbtiCode] : undefined;

  // Gradebook & Aptitude Scores
  const [gradebook, setGradebook] = useState<SemesterGradebook>(() =>
    savedDossier?.gradebook || createEmptySemesterGradebook()
  );
  const [aptitudeScores, setAptitudeScores] = useState<Record<string, number | ''>>(
    savedDossier?.aptitudeScores || {}
  );
  const [electivePair, setElectivePair] = useState<[string, string]>(
    savedDossier?.electivePair || ['physics', 'chemistry']
  );

  const gradebookSummary = useMemo(
    () => analyzeSemesterGradebook(gradebook, {}, electivePair),
    [gradebook, electivePair]
  );

  // Latest entered scores map for MOET TT 06/2026 & Diagnosis
  const latestSubjectScores = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    for (const subj of CULTURAL_SUBJECTS_META) {
      const rec = gradebook[subj.key];
      if (!rec) continue;
      for (let i = SEMESTER_LABELS.length - 1; i >= 0; i--) {
        const val = rec[SEMESTER_LABELS[i].key];
        if (typeof val === 'number' && Number.isFinite(val)) {
          map[subj.key] = val;
          break;
        }
      }
    }
    return map;
  }, [gradebook]);

  // Selection state across Steps 1 -> 4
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
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState<string>('');
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string>(
    savedDossier?.selectedSchoolCode || ''
  );
  const [selectedSchoolName, setSelectedSchoolName] = useState<string>(
    savedDossier?.selectedSchoolName || ''
  );

  // AI Diagnosis, University Recs, Live Research & 360 Report
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [diagnosisSummary, setDiagnosisSummary] = useState<string>('');
  const [recommendedMajors, setRecommendedMajors] = useState<
    Array<{ key: string; name: string; codeTT09: string; reason: string; combos: string[]; matchScore: number }>
  >([]);

  const [isLoadingSchools, setIsLoadingSchools] = useState(false);
  const [schoolRecs, setSchoolRecs] = useState<GeneratedUniversityRecommendation[]>([]);
  const [schoolRecsHeadline, setSchoolRecsHeadline] = useState<string>('');
  const [schoolRecsError, setSchoolRecsError] = useState<string>('');

  const [liveResearchingCode, setLiveResearchingCode] = useState<string | null>(null);
  const [liveResearchResult, setLiveResearchResult] = useState<LiveSchoolResearchResult | null>(null);

  const [panoramaReport, setPanoramaReport] = useState<FuturePanoramaReport | null>(null);
  const [isRefreshingPanorama, setIsRefreshingPanorama] = useState(false);

  const currentMajor = useMemo<CareerCatalogEntry | null>(() => {
    if (selectedMajorKey) {
      const resolved = resolveCatalogMajorByKey(selectedMajorKey);
      if (resolved) return resolved;
    }
    return null;
  }, [selectedMajorKey]);

  const parsedExpectedScore = useMemo(() => {
    const n = parseFloat(expectedScoreInput.replace(',', '.'));
    return Number.isFinite(n) && n >= 0 && n <= 30 ? n : null;
  }, [expectedScoreInput]);

  // Strict MOET TT 06/2026 Eligibility Evaluation
  const activeComboObj = useMemo(
    () => VERIFIED_COMBINATIONS_219.find((c) => c.code === selectedComboCode),
    [selectedComboCode]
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
      selectedSchoolCode,
      selectedSchoolName,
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
    aptitudeScores,
    electivePair,
    latestSubjectScores,
    currentMajor,
    selectedComboCode,
    expectedScoreInput,
    selectedTargetJob,
    maxTuitionMln,
    selectedRegions,
    selectedSchoolCode,
    selectedSchoolName,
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

  const handleGradeCellChange = (subjectKey: string, semester: SemesterKey, raw: string) => {
    const cleaned = raw.replace(',', '.').trim();
    const num = cleaned === '' ? '' : parseFloat(cleaned);
    const val: number | '' =
      cleaned === ''
        ? ''
        : Number.isFinite(num as number)
          ? Math.max(0, Math.min(10, Math.round((num as number) * 100) / 100))
          : '';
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
    setAptitudeScores({});
    setSelectedMajorKey('');
    setSelectedComboCode('');
    setExpectedScoreInput('');
    setSelectedTargetJob('');
    setSelectedSchoolCode('');
    setSelectedSchoolName('');
    setRecommendedMajors([]);
    setSchoolRecs([]);
    setPanoramaReport(null);
    setActiveTab('tab-major');
  };

  // Step 1: Run Diagnosis
  const handleRunDiagnosis = async () => {
    setIsDiagnosing(true);
    try {
      const effectiveProfile =
        riasecProfile ||
        (Object.values(riasecScores).some((v) => v > 0)
          ? createRiasecProfileFromNormalizedScores(riasecScores)
          : null);
      const canonicalHolland = formatCanonicalHollandCode(riasecScores, 3);

      const localRanked = rankMajorsByEvidence(
        CAREER_CATALOG.map((c) => ({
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

      const mappedLocal = localRanked.slice(0, 6).map((item) => {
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
          codeTT09: item.codeTT09 || cat?.codeTT09 || 'Đang cập nhật',
          reason: item.explanation || 'Phù hợp năng lực và sở thích đã khai báo.',
          combos: cat?.admissionsCombos || item.admissionsCombos || ['A00', 'D01'],
          matchScore: item.interestSimilarityIndex ?? 72,
        };
      });

      setRecommendedMajors(mappedLocal);

      if (mappedLocal.length > 0 && !selectedMajorKey) {
        setSelectedMajorKey(mappedLocal[0].key);
      }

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
      });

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
    const recs = getMajorAdmissionRecords(currentMajor.codeTT09 || currentMajor.name);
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
    try {
      const candidateScore =
        parsedExpectedScore ??
        evaluatedCombos.find((c) => c.code === selectedComboCode)?.total ??
        gradebookSummary.grade12ComboScore;

      const res = await requestGeminiUniversityRecommendations({
        majorName: currentMajor.name,
        majorCode: currentMajor.codeTT09,
        comboCode: selectedComboCode || validCombosForMajor[0] || 'A00',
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

  // Live DeepSeek school research endpoint
  const handleLiveSchoolResearch = async (schoolCode: string) => {
    setLiveResearchingCode(schoolCode);
    setLiveResearchResult(null);
    try {
      const resp = await fetch('/api/admissions/research-school-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
          admissionsSummary: json?.error || 'Chưa cấu hình DEEPSEEK_API_KEY trên máy chủ để tìm kiếm trực tuyến.',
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
      evaluatedCombos.find((c) => c.code === selectedComboCode)?.total ??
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
      chosenMajorName: currentMajor?.name || 'Công nghệ thông tin',
      chosenMajorCode: currentMajor?.codeTT09,
      chosenComboCode: selectedComboCode || validCombosForMajor[0] || 'A00',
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
    if (activeTab === 'tab-domino') {
      buildOrRefreshPanorama(false);
    }
  }, [activeTab]);

  const targetJobsList = useMemo(
    () => (currentMajor ? getTargetJobsForMajor(currentMajor) : []),
    [currentMajor]
  );

  return (
    <section aria-label="Cổng Chẩn đoán 4 bước chọn ngành và trường" className="space-y-6">
      <SectionHeader
        title="CỔNG CHẨN ĐOÁN HƯỚNG NGHIỆP & TUYỂN SINH 4 BƯỚC"
        subtitle="Quy trình khoa học: Sở thích Holland & Học lực → Chọn Ngành → Chọn Tổ hợp → Lọc 300 Trường & Lập Báo cáo 360°."
        rightSlot={
          <button
            type="button"
            onClick={handleResetDossier}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#475569] text-xs font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Làm mới hồ sơ</span>
          </button>
        }
      />

      {/* Flat 01 / 02 / 03 / 04 Numbered Underline Stepper */}
      <div className="grid grid-cols-2 lg:grid-cols-4 border border-hairline rounded-[2px] bg-white divide-y lg:divide-y-0 sm:divide-x divide-hairline">
        {[
          { id: 'tab-major', num: '01', label: 'Chẩn đoán & Chọn Ngành' },
          { id: 'tab-combo', num: '02', label: 'Chọn Tổ hợp & Điểm' },
          { id: 'tab-university', num: '03', label: 'Gợi ý 300 Trường ĐH' },
          { id: 'tab-domino', num: '04', label: 'Báo cáo 360° & E-Portfolio' },
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as GuidanceStepKey)}
              className={`px-3.5 py-3 text-left transition-colors cursor-pointer flex items-center gap-2.5 border-b-[3px] ${
                active
                  ? 'bg-surface-tint text-brand-deep border-brand'
                  : 'bg-white text-[#0F172A] border-transparent hover:bg-[#F8FAFC]'
              }`}
            >
              <span
                className={`font-mono text-sm font-extrabold tabular-nums shrink-0 ${
                  active ? 'text-brand' : 'text-[#64748B]'
                }`}
              >
                {tab.num}
              </span>
              <span className="text-xs font-bold truncate">{tab.label}</span>
            </button>
          );
        })}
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

      {/* ==================== STEP 1: MAJOR DIAGNOSIS ==================== */}
      {activeTab === 'tab-major' && (
        <div className="space-y-6">
          {/* Student Profile & Career Values */}
          <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4 text-xs">
            <h3 className="text-sm font-extrabold text-brand-deep uppercase border-b border-hairline pb-2">
              1.1. Thông tin học sinh, Sở thích &amp; Giá trị nghề nghiệp
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Họ và tên (hiển thị trên hồ sơ):</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Khối lớp hiện tại:</label>
                <select
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value as StudentGradeLevel)}
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  <option value="GRADE_10">Lớp 10 (Khám phá &amp; chọn môn)</option>
                  <option value="GRADE_11">Lớp 11 (Ôn ĐGNL / Chứng chỉ)</option>
                  <option value="GRADE_12">Lớp 12 (Chốt NV tuyển sinh)</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Chọn trực tiếp ngành (nếu đã biết):</label>
                <select
                  value={selectedMajorKey}
                  onChange={(e) => setSelectedMajorKey(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                >
                  <option value="">-- Chưa chọn / để hệ thống gợi ý --</option>
                  {CAREER_CATALOG.map((m) => {
                    const key = getSelectableMajorKey(m);
                    return (
                      <option key={key} value={key}>
                        {m.name} ({m.codeTT09})
                      </option>
                    );
                  })}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Sở thích nghề nghiệp:</label>
                <input
                  type="text"
                  value={careerInterests}
                  onChange={(e) => setCareerInterests(e.target.value)}
                  placeholder="VD: Công nghệ AI, Tâm lý học, Y khoa..."
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Thế mạnh học tập:</label>
                <input
                  type="text"
                  value={careerStrengths}
                  onChange={(e) => setCareerStrengths(e.target.value)}
                  placeholder="VD: Tư duy Toán logic, giao tiếp tốt..."
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Điểm yếu / Rào cản cần lưu ý:</label>
                <input
                  type="text"
                  value={careerWeaknesses}
                  onChange={(e) => setCareerWeaknesses(e.target.value)}
                  placeholder="VD: Ngại nói trước đám đông, yếu ngoại ngữ..."
                  className="w-full px-3 py-2 rounded border border-[#CBD5E1] bg-white text-[#0F172A]"
                />
              </div>
            </div>

            <div>
              <div className="font-semibold text-[#475569] mb-1.5">Giá trị nghề nghiệp ưu tiên (chọn nhiều):</div>
              <div className="flex flex-wrap gap-1.5">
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
                      className={`px-2.5 py-1 rounded-[2px] border text-[11px] font-semibold cursor-pointer ${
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

          {/* 1.2 Holland RIASEC Interactive Radar + Optional 60-Question Test */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                1.2. Định vị Sở thích Holland (RIASEC)
              </h3>
              <button
                type="button"
                onClick={() => setShowFullRiasecQuiz((prev) => !prev)}
                className="px-3 py-1.5 rounded-[2px] border border-brand bg-surface-tint hover:bg-surface-subhead text-brand-deep font-bold text-xs cursor-pointer"
              >
                {showFullRiasecQuiz ? 'Ẩn bài trắc nghiệm 60 câu' : 'Làm bài trắc nghiệm chuẩn 60 câu O*NET'}
              </button>
            </div>

            {showFullRiasecQuiz && (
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
              title="Biểu đồ Lục giác Holland (Kéo đỉnh hoặc thanh trượt để nhập điểm)"
              subtitle="Có thể tự điều chỉnh nhanh 6 trục R-I-A-S-E-C hoặc làm đủ 60 câu để điền tự động."
            />
          </div>

          {/* 1.3 MBTI 12-Question Assessment (Titles Only) */}
          <div className="rounded-[2px] border border-hairline bg-white overflow-hidden text-xs">
            <div className="px-4 sm:px-5 py-3 bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-2 border-b border-hairline">
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                1.3. Trắc nghiệm Xu hướng Tính cách MBTI (12 câu ngắn)
              </h3>
              <span className="px-2.5 py-0.5 rounded-[2px] bg-surface-tint border border-brand-tint text-brand-deep font-mono font-bold">
                {mbtiEval.isComplete ? `Kết quả: ${mbtiCode} (${mbtiMeta?.title || ''})` : `Đã chọn ${Object.keys(mbtiAnswers).length}/12 câu`}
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

          {/* 1.4 6-Semester Gradebook (Dynamic Subject Count) + Aptitude */}
          <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden bg-white text-xs">
            <div className="px-4 py-2.5 bg-brand text-white flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold uppercase tracking-wide">
                1.4. Bảng điểm {CULTURAL_SUBJECTS_META.length} môn qua 6 học kỳ (THPT) &amp; Môn Năng khiếu
              </span>
              <span className="font-mono text-[11px] bg-white/15 px-2 py-0.5 rounded-[2px]">
                Tổ hợp mạnh nhất từ học bạ: {gradebookSummary.primaryComboCode} ({gradebookSummary.grade12ComboScore}đ)
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="nx-portal-table">
                <thead>
                  <tr>
                    <th>Môn học</th>
                    {SEMESTER_LABELS.map((sem) => (
                      <th key={sem.key} className="text-center w-20">
                        {sem.shortLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {CULTURAL_SUBJECTS_META.map((subj) => (
                    <tr key={subj.key}>
                      <td className="font-semibold text-[#0F172A] whitespace-nowrap">{subj.label}</td>
                      {SEMESTER_LABELS.map((sem) => {
                        const rawVal = gradebook[subj.key]?.[sem.key];
                        return (
                          <td key={sem.key} className="text-center">
                            <input
                              type="text"
                              inputMode="decimal"
                              aria-label={`${subj.label} ${sem.shortLabel}`}
                              value={rawVal === '' || rawVal === undefined ? '' : String(rawVal)}
                              onChange={(e) => handleGradeCellChange(subj.key, sem.key, e.target.value)}
                              placeholder="—"
                              className="w-14 px-1.5 py-1 text-center rounded border border-[#CBD5E1] bg-white font-mono text-xs tabular-nums"
                            />
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-4 bg-[#F8FAFC] border-t border-hairline space-y-2">
              <div className="font-bold text-brand-deep">Điểm môn Năng khiếu (nếu thi Khối H, V, N, M, T, R, S):</div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {APTITUDE_SUBJECTS_METADATA.map((subject) => (
                  <div key={subject.key} className="p-2 rounded-[2px] bg-white border border-hairline">
                    <label className="block text-[10px] font-semibold text-[#475569] truncate" title={subject.label}>
                      {subject.label}
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={aptitudeScores[subject.key] === undefined ? '' : String(aptitudeScores[subject.key])}
                      onChange={(e) => {
                        const cleaned = e.target.value.replace(',', '.').trim();
                        const num = cleaned === '' ? '' : parseFloat(cleaned);
                        setAptitudeScores((prev) => ({
                          ...prev,
                          [subject.key]:
                            cleaned === ''
                              ? ''
                              : Number.isFinite(num as number)
                                ? Math.max(0, Math.min(10, num as number))
                                : '',
                        }));
                      }}
                      placeholder="0–10"
                      className="w-full mt-1 px-2 py-1 rounded-[2px] border border-[#CBD5E1] font-mono text-xs tabular-nums"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Step 1 Submit CTA */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleRunDiagnosis}
              disabled={isDiagnosing}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[2px] bg-brand hover:opacity-95 text-white font-bold text-xs cursor-pointer disabled:opacity-60"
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
                onClick={() => setActiveTab('tab-combo')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[2px] bg-brand-deep hover:opacity-95 text-white font-bold text-xs cursor-pointer"
              >
                <span>Sang Bước 2: Chọn Tổ hợp cho {currentMajor.name}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {diagnosisSummary && (
            <div className="p-4 rounded-[2px] border border-brand-tint bg-surface-tint space-y-3 text-xs">
              <div className="font-bold text-brand-deep">{diagnosisSummary}</div>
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
                            Mã TT 09: {maj.codeTT09} · Tổ hợp: {maj.combos.slice(0, 4).join(', ')}
                          </div>
                          <p className="text-[11px] text-[#334155] line-clamp-2">{maj.reason}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedMajorKey(maj.key);
                            setActiveTab('tab-combo');
                          }}
                          className="text-left text-brand-deep hover:underline font-bold text-[11px] cursor-pointer"
                        >
                          Chọn ngành này → Bước 2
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

      {/* ==================== STEP 2: COMBINATION & SCORE ==================== */}
      {activeTab === 'tab-combo' && (
        <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                Bước 2 · Chọn Tổ hợp môn &amp; Mức điểm dự kiến
              </h3>
              <p className="text-[#475569] mt-0.5">
                Ngành đang chọn: <strong className="text-[#0F172A]">{currentMajor?.name || 'Chưa chọn ngành ở Bước 1'}</strong>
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
              title="Bạn chưa chọn ngành ở Bước 1"
              description="Vui lòng chọn một ngành đào tạo ở Bước 1 để hệ thống lọc danh sách tổ hợp xét tuyển hợp lệ."
              actionLabel="Quay lại Bước 1"
              onAction={() => setActiveTab('tab-major')}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#475569] mb-1">
                    Điểm 3 môn dự kiến (Thang 30):
                  </label>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={expectedScoreInput}
                    onChange={(e) => setExpectedScoreInput(e.target.value)}
                    placeholder="VD: 24,5 (hoặc dùng điểm bảng điểm)"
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
                    onClick={() => setActiveTab('tab-university')}
                    disabled={!moetEligibility.eligibleForUniversity}
                    className="w-full py-2.5 px-4 rounded-[2px] bg-brand hover:opacity-95 text-white font-bold cursor-pointer disabled:opacity-50"
                  >
                    Sang Bước 3: Lọc 300 Trường →
                  </button>
                </div>
              </div>

              <div className="border border-hairline rounded-[2px] overflow-hidden bg-white">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 -mr-[1px] -mb-[1px]">
                {evaluatedCombos.map((c) => {
                  const isSelected = selectedComboCode === c.code;
                  return (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => setSelectedComboCode(c.code)}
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
                          {c.total !== null ? `${c.total}đ` : 'Chờ nhập điểm'}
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

      {/* ==================== STEP 3: UNIVERSITY RECOMMENDATIONS ==================== */}
      {activeTab === 'tab-university' && (
        <div className="space-y-4 text-xs">
          <div className="rounded-[2px] border border-hairline bg-white p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-brand-deep uppercase">
                  Bước 3 · Đề xuất Trường Đại học Phù hợp (An toàn · Vừa sức · Mơ ước)
                </h3>
                <p className="text-[#475569] mt-0.5">
                  Ngành: <strong>{currentMajor?.name || 'Chưa chọn'}</strong> · Tổ hợp:{' '}
                  <strong>{selectedComboCode || 'Tự động'}</strong>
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
                  onChange={(e) => setMaxTuitionMln(Number(e.target.value))}
                  className="w-full accent-brand"
                />
              </div>
              <div>
                <label className="block font-semibold text-[#475569] mb-1">Khu vực ưu tiên:</label>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      { id: 'BAC', label: 'Bắc' },
                      { id: 'TRUNG', label: 'Trung' },
                      { id: 'NAM', label: 'Nam' },
                      { id: 'DBSCL', label: 'ĐBSCL' },
                    ] as const
                  ).map((reg) => {
                    const active = selectedRegions.includes(reg.id);
                    return (
                      <button
                        key={reg.id}
                        type="button"
                        onClick={() =>
                          setSelectedRegions((prev) =>
                            prev.includes(reg.id)
                              ? prev.length > 1
                                ? prev.filter((x) => x !== reg.id)
                                : prev
                              : [...prev, reg.id]
                          )
                        }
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
                <label className="block font-semibold text-[#475569] mb-1">Lọc theo tỉnh/thành (tùy chọn):</label>
                <input
                  type="text"
                  value={selectedProvinceFilter}
                  onChange={(e) => setSelectedProvinceFilter(e.target.value)}
                  placeholder="VD: Hà Nội, Cần Thơ, TP.HCM..."
                  className="w-full px-3 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                />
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

            {!schoolRecsError && schoolRecs.length === 0 && !isLoadingSchools && (
              <EmptyStateBanner
                variant="empty"
                title="Nhấn 'Gợi ý trường phù hợp' để lọc danh sách trường"
                description="Hệ thống chỉ chạy đối chiếu khi bạn nhấn nút để tránh làm gián đoạn quá trình nhập điểm."
                actionLabel={currentMajor ? 'Gợi ý trường ngay' : 'Chọn ngành ở Bước 1'}
                onAction={currentMajor ? handleFetchUniversityRecs : () => setActiveTab('tab-major')}
              />
            )}

            {schoolRecs.length > 0 && (
              <div className="space-y-3">
                <div className="font-bold text-brand-deep">{schoolRecsHeadline}</div>
                <div className="border border-[#B8C4D0] rounded-[2px] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="nx-portal-table">
                      <thead>
                        <tr>
                          <th>Tầng</th>
                          <th>Trường Đại học</th>
                          <th>Điểm chuẩn</th>
                          <th>Học phí</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {schoolRecs.map((sch) => {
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
                              </td>
                              <td>
                                <div className="font-bold text-brand-deep">
                                  [{sch.code}] {sch.name}
                                </div>
                                <div className="text-[11px] text-[#475569]">{sch.city} · {sch.fitReason}</div>
                              </td>
                              <td className="font-mono font-bold text-[#0F172A] tabular-nums whitespace-nowrap">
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
                                    setActiveTab('tab-domino');
                                  }}
                                  className="px-2.5 py-1 rounded-[2px] bg-brand text-white font-bold text-[11px] cursor-pointer"
                                >
                                  Chọn → Bước 4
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
                                    onClick={() => onSelectSchool(sch.code)}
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

      {/* ==================== STEP 4: 360 FUTURE PANORAMA ==================== */}
      {activeTab === 'tab-domino' && panoramaReport && (
        <FuturePanoramaReportView
          report={panoramaReport}
          gradebookSummary={gradebookSummary}
          isRefreshingAI={isRefreshingPanorama}
          selectedSchoolCode={selectedSchoolCode}
          selectedSchoolName={selectedSchoolName}
          selectedMajorName={currentMajor?.name}
          selectedComboCode={selectedComboCode}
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
          onSelectSchoolByCode={onSelectSchool}
        />
      )}
    </section>
  );
};
