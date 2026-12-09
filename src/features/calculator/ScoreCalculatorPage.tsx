import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Sparkles, Trash2 } from 'lucide-react';
import { AUDITED_INSTITUTIONS_300, getAuditedInstitution } from '../../data/auditedInstitutionsData';
import { AUDITED_FORMULAS_LIBRARY } from '../../data/admissionsAuditedEngine';
import { AUDITED_MAJOR_METHOD_SCORING_DB } from '../../data/auditedMajorScoringDatabase';
import { VERIFIED_COMBINATIONS_219 } from '../../data/verifiedAdmissionDatabase';
import {
  CAND_INSTITUTION_CODES,
  executeAdmissionsCalculation,
  normalizeCandInstitutionCode,
  type ComprehensiveCandidateInput,
  type EngineScoringBreakdown,
} from '../../services/admissionsCalculationEngine';
import { deepMergeScoreMap, isIntermediateDecimalDraft, roundScore2, validateScoreInput } from '../../utils/scoreUtils';
import { formatFormulaDisplay } from '../../utils/formulaFormatter';
import { formatAdmissionMethod } from '../../utils/admissionsFormatters';
import { CALCULATOR_STORAGE_KEY } from '../../utils/dossierStorage';
import {
  createEmptyCalculatorInput,
  findTop3CombinationsForCandidate,
  resolvedComboSubjectList,
} from '../../utils/calculatorHelpers';
import { ACTIVE_SEASON_YEAR } from '../../config/systemVersion';
import { ACTIVE_PRIMARY_INSTITUTION_COUNT } from '../../utils/campusDirectoryEntries';
import { SectionHeader } from '../../ui/SectionHeader';
import { AuditedAdmissionsSuite } from './AuditedAdmissionsSuite';
import { Reveal } from '../../ui/motion/Reveal';

const DEFAULT_BKA_RECORD_ID =
  AUDITED_MAJOR_METHOD_SCORING_DB.find((r) => r.institution_code === 'BKA')?.record_id ||
  AUDITED_MAJOR_METHOD_SCORING_DB[0]?.record_id ||
  '';

interface ScoreCalculatorPageProps {
  initialRecordId?: string;
  initialSchoolCode?: string;
  onSelectSchool: (code: string) => void;
}

export const ScoreCalculatorPage: React.FC<ScoreCalculatorPageProps> = ({
  initialRecordId = DEFAULT_BKA_RECORD_ID,
  initialSchoolCode,
  onSelectSchool,
}) => {
  const [calculatorTab, setCalculatorTab] = useState<'quick' | 'audited'>('quick');
  const [showOtherLanguagesCalc, setShowOtherLanguagesCalc] = useState(false);
  const [showSeparateExamsCalc, setShowSeparateExamsCalc] = useState(false);

  const savedCalcState = useMemo(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(CALCULATOR_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const resolvedInitialSchoolCode = useMemo(() => {
    if (!initialSchoolCode) return undefined;
    return getAuditedInstitution(initialSchoolCode)?.code || initialSchoolCode.toUpperCase();
  }, [initialSchoolCode]);

  const [selectedRecordId, setSelectedRecordId] = useState<string>(() => {
    if (resolvedInitialSchoolCode) {
      const schoolRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(
        (r) => r.institution_code === resolvedInitialSchoolCode
      );
      if (schoolRec) return schoolRec.record_id;
    }
    if (initialRecordId && AUDITED_MAJOR_METHOD_SCORING_DB.some((r) => r.record_id === initialRecordId)) {
      return initialRecordId;
    }
    if (
      savedCalcState?.selectedRecordId &&
      AUDITED_MAJOR_METHOD_SCORING_DB.some((r) => r.record_id === savedCalcState.selectedRecordId)
    ) {
      return savedCalcState.selectedRecordId;
    }
    return DEFAULT_BKA_RECORD_ID;
  });

  const [selectionMode, setSelectionMode] = useState<'bySchool' | 'byMajorSearch'>('bySchool');
  const [majorSearchQuery, setMajorSearchQuery] = useState('');
  const [subjectInputMode, setSubjectInputMode] = useState<'combo' | 'all'>('combo');

  const [candidateInput, setCandidateInput] = useState<ComprehensiveCandidateInput>(() => {
    const empty = createEmptyCalculatorInput();
    const savedInput = savedCalcState?.candidateInput;
    if (!savedInput || typeof savedInput !== 'object') return empty;
    return {
      ...empty,
      ...savedInput,
      thptScores: deepMergeScoreMap(empty.thptScores, savedInput.thptScores),
      transcriptAvg6HK: deepMergeScoreMap(empty.transcriptAvg6HK, savedInput.transcriptAvg6HK),
    };
  });
  const [calcDrafts, setCalcDrafts] = useState<Record<string, string>>({});
  const [calcErrors, setCalcErrors] = useState<Record<string, string>>({});
  const hasCalcErrors = Object.keys(calcErrors).length > 0;

  const [selectedUniCode, setSelectedUniCode] = useState<string>(() => {
    if (resolvedInitialSchoolCode) return resolvedInitialSchoolCode;
    const rec = AUDITED_MAJOR_METHOD_SCORING_DB.find((r) => r.record_id === selectedRecordId);
    return rec?.institution_code || 'BKA';
  });

  useEffect(() => {
    if (!resolvedInitialSchoolCode) return;
    setSelectionMode('bySchool');
    setSelectedUniCode(resolvedInitialSchoolCode);
    const firstRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(
      (r) => r.institution_code === resolvedInitialSchoolCode
    );
    if (firstRec) setSelectedRecordId(firstRec.record_id);
  }, [resolvedInitialSchoolCode]);

  const recordsOfSelectedUni = useMemo(
    () => AUDITED_MAJOR_METHOD_SCORING_DB.filter((r) => r.institution_code === selectedUniCode),
    [selectedUniCode]
  );

  const selectedRecord = useMemo(() => {
    if (selectionMode === 'byMajorSearch') {
      return AUDITED_MAJOR_METHOD_SCORING_DB.find((r) => r.record_id === selectedRecordId) || null;
    }
    if (recordsOfSelectedUni.length === 0) return null;
    return recordsOfSelectedUni.find((r) => r.record_id === selectedRecordId) || recordsOfSelectedUni[0];
  }, [selectionMode, selectedRecordId, recordsOfSelectedUni]);

  const [selectedComboCode, setSelectedComboCode] = useState<string>(() => {
    if (savedCalcState?.selectedComboCode) return savedCalcState.selectedComboCode;
    return selectedRecord?.subject_combinations?.[0] || 'A00';
  });

  useEffect(() => {
    if (!selectedRecord) return;
    setSelectedUniCode(selectedRecord.institution_code);
    const allowed =
      selectedRecord.subject_combinations && selectedRecord.subject_combinations.length > 0
        ? selectedRecord.subject_combinations
        : ['A00'];
    if (!allowed.includes(selectedComboCode)) setSelectedComboCode(allowed[0]);
  }, [selectedRecord]);

  const globalMatchingRecords = useMemo(() => {
    const q = majorSearchQuery.toLowerCase().trim();
    if (!q) return [];
    return AUDITED_MAJOR_METHOD_SCORING_DB.filter(
      (r) =>
        r.audited_major_name.toLowerCase().includes(q) ||
        r.institution_code.toLowerCase().includes(q) ||
        (r.campus_location && r.campus_location.toLowerCase().includes(q))
    ).slice(0, 60);
  }, [majorSearchQuery]);

  const currentComboMeta = useMemo(
    () =>
      VERIFIED_COMBINATIONS_219.find((c) => c.code === selectedComboCode) || {
        code: selectedComboCode,
        name: 'Tổ hợp môn xét tuyển',
        subjects: ['Toán', 'Vật lý', 'Hóa học'] as [string, string, string],
      },
    [selectedComboCode]
  );

  const resolvedSubjects = useMemo(
    () => resolvedComboSubjectList(currentComboMeta.subjects, candidateInput),
    [currentComboMeta, candidateInput]
  );

  const [comboSlotScores, setComboSlotScores] = useState<[number | null, number | null, number | null]>(() => [
    resolvedSubjects[0]?.score ?? null,
    resolvedSubjects[1]?.score ?? null,
    resolvedSubjects[2]?.score ?? null,
  ]);

  const syncComboSlotsFromInput = (comboCode: string, input: ComprehensiveCandidateInput) => {
    const meta = VERIFIED_COMBINATIONS_219.find((c) => c.code === comboCode) || {
      subjects: ['Toán', 'Vật lý', 'Hóa học'] as [string, string, string],
    };
    const nextResolved = resolvedComboSubjectList(meta.subjects, input);
    setComboSlotScores([
      nextResolved[0]?.score ?? null,
      nextResolved[1]?.score ?? null,
      nextResolved[2]?.score ?? null,
    ]);
    setCalcDrafts((prev) => {
      const next = { ...prev };
      delete next['slot:0'];
      delete next['slot:1'];
      delete next['slot:2'];
      return next;
    });
  };

  const prevComboKeyRef = useRef<string>(`${selectedRecordId}::${selectedComboCode}`);
  useEffect(() => {
    const nextKey = `${selectedRecordId}::${selectedComboCode}`;
    if (prevComboKeyRef.current !== nextKey) {
      prevComboKeyRef.current = nextKey;
      setComboSlotScores([
        resolvedSubjects[0]?.score ?? null,
        resolvedSubjects[1]?.score ?? null,
        resolvedSubjects[2]?.score ?? null,
      ]);
      setCalcDrafts((prev) => {
        const next = { ...prev };
        delete next['slot:0'];
        delete next['slot:1'];
        delete next['slot:2'];
        return next;
      });
    }
  }, [selectedRecordId, selectedComboCode, resolvedSubjects]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(
          CALCULATOR_STORAGE_KEY,
          JSON.stringify({
            selectedRecordId,
            selectedComboCode,
            candidateInput,
          })
        );
      } catch {}
    }, 300);
    return () => window.clearTimeout(timer);
  }, [selectedRecordId, selectedComboCode, candidateInput]);

  const handleClearCalculatorScores = () => {
    setCandidateInput(createEmptyCalculatorInput());
    setComboSlotScores([null, null, null]);
    setCalcDrafts({});
    setCalcErrors({});
    try {
      window.localStorage.removeItem(CALCULATOR_STORAGE_KEY);
    } catch {}
  };

  const handleCalcValidatedText = (
    fieldKey: string,
    rawVal: string,
    min: number,
    max: number,
    label: string,
    onCommit: (val: number | null) => void
  ) => {
    setCalcDrafts((prev) => ({ ...prev, [fieldKey]: rawVal }));
    if (isIntermediateDecimalDraft(rawVal)) {
      setCalcErrors((prev) => {
        if (!(fieldKey in prev)) return prev;
        const next = { ...prev };
        delete next[fieldKey];
        return next;
      });
      return;
    }
    const check = validateScoreInput(rawVal, min, max, label);
    setCalcErrors((prev) => {
      const next = { ...prev };
      if (check.error) next[fieldKey] = check.error;
      else delete next[fieldKey];
      return next;
    });
    if (check.isEmpty) onCommit(null);
    else if (check.isValid && check.value !== null) onCommit(roundScore2(check.value));
    else onCommit(null);
  };

  const handleCalcDraftBlur = (fieldKey: string) => {
    setCalcDrafts((prev) => {
      if (!(fieldKey in prev) || calcErrors[fieldKey]) return prev;
      const next = { ...prev };
      delete next[fieldKey];
      return next;
    });
  };

  const effectiveCalculatorInput = useMemo<ComprehensiveCandidateInput>(() => {
    if (subjectInputMode === 'combo' && comboSlotScores.every((v) => typeof v === 'number')) {
      return { ...candidateInput, comboSubjectScores: comboSlotScores as [number, number, number] };
    }
    return { ...candidateInput, comboSubjectScores: undefined };
  }, [candidateInput, subjectInputMode, comboSlotScores]);

  const result: EngineScoringBreakdown | null = useMemo(() => {
    if (!selectedRecord || hasCalcErrors) return null;
    return executeAdmissionsCalculation(
      selectedRecord.formula_id,
      selectedRecord.institution_code,
      effectiveCalculatorInput,
      selectedRecord.audited_official_scale,
      selectedRecord.scale_max,
      selectedComboCode
    );
  }, [selectedRecord, effectiveCalculatorInput, selectedComboCode, hasCalcErrors]);

  const isScale100Record = Boolean(
    selectedRecord && (selectedRecord.scale_max === 100 || selectedRecord.audited_official_scale === 'THANG_100')
  );
  const isCandSelected = Boolean(
    selectedRecord &&
      CAND_INSTITUTION_CODES.has(normalizeCandInstitutionCode(selectedRecord.institution_code))
  );
  const needsSeparateExamInput = Boolean(
    selectedRecord &&
      (/HSA|VACT|TSA|BCA|SAT|SPT|XTTN|TESTAS/i.test(
        `${selectedRecord.formula_id} ${selectedRecord.method_id}`
      ) ||
        isCandSelected)
  );

  const top3OptimalCombos = useMemo(
    () =>
      findTop3CombinationsForCandidate(
        {
          ...candidateInput,
          comboSubjectScores: undefined,
        },
        selectedRecord
      ),
    [candidateInput, selectedRecord]
  );

  const all17Subjects: Array<{ field: keyof ComprehensiveCandidateInput['thptScores']; label: string }> = [
    { field: 'math', label: 'Toán' },
    { field: 'literature', label: 'Ngữ văn' },
    { field: 'english', label: 'Tiếng Anh' },
    { field: 'physics', label: 'Vật lý' },
    { field: 'chemistry', label: 'Hóa học' },
    { field: 'biology', label: 'Sinh học' },
    { field: 'history', label: 'Lịch sử' },
    { field: 'geography', label: 'Địa lý' },
    { field: 'civics', label: 'GDKT&PL' },
    { field: 'informatics', label: 'Tin học' },
    { field: 'technology', label: 'Công nghệ' },
    { field: 'russian', label: 'Tiếng Nga' },
    { field: 'french', label: 'Tiếng Pháp' },
    { field: 'chinese', label: 'Tiếng Trung' },
    { field: 'german', label: 'Tiếng Đức' },
    { field: 'japanese', label: 'Tiếng Nhật' },
    { field: 'korean', label: 'Tiếng Hàn' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8 space-y-6 text-sm text-[#0F172A]">
      <Reveal distance={10} duration={0.26}>
        <SectionHeader
          as="h1"
          title={`MÁY TÍNH ĐIỂM XÉT TUYỂN ${ACTIVE_SEASON_YEAR}`}
          subtitle="THPT · Học bạ · ĐGNL HSA/V-ACT · ĐGTD TSA · Bộ Công an · 7 ngoại ngữ · Năng khiếu · Ưu tiên TT 06."
          rightSlot={
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex border-b border-hairline bg-white">
                <button
                  type="button"
                  onClick={() => setCalculatorTab('quick')}
                  className={`px-3.5 py-2 font-bold text-xs sm:text-sm cursor-pointer border-b-[2px] -mb-[1px] ${
                    calculatorTab === 'quick'
                      ? 'border-brand text-brand-deep bg-surface-tint'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Máy tính nhanh
                </button>
                <button
                  type="button"
                  onClick={() => setCalculatorTab('audited')}
                  className={`px-3.5 py-2 font-bold text-xs sm:text-sm cursor-pointer border-b-[2px] -mb-[1px] ${
                    calculatorTab === 'audited'
                      ? 'border-brand text-brand-deep bg-surface-tint'
                      : 'border-transparent text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  Kiểm tra {AUDITED_FORMULAS_LIBRARY.length} công thức
                </button>
              </div>
              {calculatorTab === 'quick' && (
                <button
                  type="button"
                  onClick={handleClearCalculatorScores}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] font-bold text-xs sm:text-sm cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>Xóa điểm</span>
                </button>
              )}
            </div>
          }
        />
      </Reveal>

      {calculatorTab === 'audited' ? (
        <AuditedAdmissionsSuite />
      ) : (
        <>
          {hasCalcErrors && (
            <div role="alert" className="p-3.5 rounded-[2px] bg-[#FEE2E2] border border-[#FCA5A5] text-[#991B1B] space-y-1">
              <div className="font-bold">Có lỗi nhập điểm vượt biên — vui lòng sửa để hệ thống tính toán:</div>
              <ul className="list-disc pl-5">
                {Object.entries(calcErrors)
                  .slice(0, 5)
                  .map(([k, msg]) => (
                    <li key={k}>{msg}</li>
                  ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Left 8 Columns: Controls & Inputs */}
            <div className="lg:col-span-8 space-y-4">
              {/* 1. School & Major Selector */}
              <div className="rounded-[2px] border border-hairline bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
                  <span className="font-extrabold uppercase text-brand-deep">
                    1. Chọn Trường &amp; Ngành Xét Tuyển
                  </span>
                  <div className="flex rounded-[2px] border border-[#CBD5E1] overflow-hidden divide-x divide-[#CBD5E1]">
                    <button
                      type="button"
                      onClick={() => setSelectionMode('bySchool')}
                      className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        selectionMode === 'bySchool'
                          ? 'bg-brand text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-surface-tint'
                      }`}
                    >
                      Theo Trường
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectionMode('byMajorSearch')}
                      className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                        selectionMode === 'byMajorSearch'
                          ? 'bg-brand text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-surface-tint'
                      }`}
                    >
                      Tìm Tên Ngành
                    </button>
                  </div>
                </div>

                {selectionMode === 'bySchool' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-[#475569] mb-1">
                        Trường Đại học ({ACTIVE_PRIMARY_INSTITUTION_COUNT} trường &amp; phân hiệu):
                      </label>
                      <select
                        value={selectedUniCode}
                        onChange={(e) => {
                          const code = e.target.value;
                          setSelectedUniCode(code);
                          const firstRec = AUDITED_MAJOR_METHOD_SCORING_DB.find(
                            (r) => r.institution_code === code
                          );
                          if (firstRec) setSelectedRecordId(firstRec.record_id);
                        }}
                        className="w-full px-3 py-2 rounded border border-[#B8C4D0] bg-white font-semibold"
                      >
                        {AUDITED_INSTITUTIONS_300.map((u) => (
                          <option key={u.code} value={u.code}>
                            [{u.code}] {u.official_name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-semibold text-[#475569] mb-1">
                        Ngành &amp; Phương thức:
                      </label>
                      <select
                        value={selectedRecord?.record_id || ''}
                        onChange={(e) => setSelectedRecordId(e.target.value)}
                        disabled={recordsOfSelectedUni.length === 0}
                        className="w-full px-3 py-2 rounded border border-[#B8C4D0] bg-white"
                      >
                        {recordsOfSelectedUni.length === 0 ? (
                          <option value="">Chưa có điểm chuẩn xác thực</option>
                        ) : (
                          recordsOfSelectedUni.map((r) => (
                            <option key={r.record_id} value={r.record_id}>
                              {r.audited_major_name} — {formatAdmissionMethod(r.method_id)} (
                              {r.audited_official_cutoff > 0 ? `${r.audited_official_cutoff}đ` : 'Theo đề án'})
                            </option>
                          ))
                        )}
                      </select>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={majorSearchQuery}
                      onChange={(e) => setMajorSearchQuery(e.target.value)}
                      placeholder="Nhập tên ngành hoặc mã trường (VD: Khoa học máy tính, Y khoa, BKA...)"
                      className="w-full px-3 py-2 rounded border border-[#B8C4D0] bg-white"
                    />
                    {globalMatchingRecords.length > 0 && (
                      <select
                        value={selectedRecord?.record_id || ''}
                        onChange={(e) => setSelectedRecordId(e.target.value)}
                        className="w-full px-3 py-2 rounded border border-[#B8C4D0] bg-white"
                      >
                        {globalMatchingRecords.map((r) => (
                          <option key={r.record_id} value={r.record_id}>
                            [{r.institution_code}] {r.audited_major_name} — {formatAdmissionMethod(r.method_id)}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                )}

                {selectedRecord && (
                  <div className="p-3 rounded-[2px] bg-surface-tint border border-brand-tint flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-brand-deep">Cách tính điểm: </span>
                      <span className="font-mono text-[#0F172A]">
                        {formatFormulaDisplay(selectedRecord.formula_expression)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectSchool(selectedRecord.institution_code)}
                      className="text-xs font-bold text-brand hover:underline cursor-pointer"
                    >
                      Xem hồ sơ {selectedRecord.institution_code} →
                    </button>
                  </div>
                )}
              </div>

              {/* 2. Combination & Subject Scores */}
              <div className="rounded-[2px] border border-hairline bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
                  <span className="font-extrabold uppercase text-brand-deep">
                    2. Nhập Điểm Môn Thi / Học Bạ &amp; Tổ Hợp ({selectedComboCode})
                  </span>
                  <div className="flex rounded-[2px] border border-[#CBD5E1] overflow-hidden divide-x divide-[#CBD5E1]">
                    <button
                      type="button"
                      onClick={() => {
                        syncComboSlotsFromInput(selectedComboCode, candidateInput);
                        setSubjectInputMode('combo');
                      }}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                        subjectInputMode === 'combo'
                          ? 'bg-brand text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-surface-tint'
                      }`}
                    >
                      3 môn theo tổ hợp
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubjectInputMode('all')}
                      className={`px-3.5 py-1.5 text-xs sm:text-sm font-bold cursor-pointer ${
                        subjectInputMode === 'all'
                          ? 'bg-brand text-white'
                          : 'bg-[#F8FAFC] text-[#0F172A] hover:bg-surface-tint'
                      }`}
                    >
                      Nhập nhiều môn (Tìm Top 3)
                    </button>
                  </div>
                </div>

                {/* Combo selector chips */}
                <div className="flex flex-wrap gap-1.5">
                  {(selectedRecord?.subject_combinations || ['A00', 'A01', 'D01']).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedComboCode(c)}
                      className={`px-3 py-1.5 rounded-[2px] font-mono font-bold text-xs sm:text-sm border cursor-pointer ${
                        selectedComboCode === c
                          ? 'bg-brand-deep text-white border-brand-deep'
                          : 'bg-[#F8FAFC] text-[#0F172A] border-[#CBD5E1] hover:bg-surface-tint'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {subjectInputMode === 'combo' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 border border-hairline rounded-[2px] divide-y sm:divide-y-0 sm:divide-x divide-hairline bg-[#F8FAFC]">
                    {resolvedSubjects.map((sub, idx) => {
                      const slotKey = `slot:${idx}`;
                      const curVal = comboSlotScores[idx];
                      return (
                        <div key={`${sub.field}-${idx}`} className="p-4">
                          <label className="block font-bold text-sm text-brand-deep mb-1.5">
                            {sub.name} (0–{sub.maxScale}):
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder={`0 - ${sub.maxScale}`}
                            value={calcDrafts[slotKey] ?? (curVal === null ? '' : String(curVal))}
                            onChange={(e) =>
                              handleCalcValidatedText(slotKey, e.target.value, 0, sub.maxScale, sub.name, (val) => {
                                setComboSlotScores((prev) => {
                                  const next: [number | null, number | null, number | null] = [...prev];
                                  next[idx] = val;
                                  return next;
                                });
                                setCandidateInput((prev) => {
                                  if (sub.field === 'btbca100') return { ...prev, btbca100: val };
                                  if (sub.field === 'artDrawing10') return { ...prev, artDrawing10: val };
                                  if (sub.field === 'performanceArt10') return { ...prev, performanceArt10: val };
                                  if (sub.field === 'sports10') return { ...prev, sports10: val };
                                  return {
                                    ...prev,
                                    thptScores: { ...prev.thptScores, [sub.field]: val },
                                  };
                                });
                              })
                            }
                            onBlur={() => handleCalcDraftBlur(slotKey)}
                            className="w-full px-3 py-2 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-base font-bold"
                          />
                          {calcErrors[slotKey] && (
                            <span className="text-xs text-[#991B1B] block mt-1">{calcErrors[slotKey]}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                      {all17Subjects
                        .filter((_, idx) => showOtherLanguagesCalc || idx < 11)
                        .map((item) => {
                          const subKey = `sub:${item.field}`;
                          const rawNum = candidateInput.thptScores[item.field];
                          return (
                            <div key={item.field} className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-[#F8FAFC]">
                              <label className="block text-xs font-bold text-[#0F172A] mb-1">
                                {item.label}
                              </label>
                              <input
                                type="text"
                                inputMode="decimal"
                                placeholder="0–10"
                                value={calcDrafts[subKey] ?? (rawNum === null || rawNum === undefined ? '' : String(rawNum))}
                                onChange={(e) =>
                                  handleCalcValidatedText(subKey, e.target.value, 0, 10, item.label, (val) =>
                                    setCandidateInput((prev) => ({
                                      ...prev,
                                      thptScores: { ...prev.thptScores, [item.field]: val },
                                    }))
                                  )
                                }
                                onBlur={() => handleCalcDraftBlur(subKey)}
                                className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-semibold"
                              />
                            </div>
                          );
                        })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setShowOtherLanguagesCalc((p) => !p)}
                        className="text-xs sm:text-sm font-bold text-brand hover:underline cursor-pointer"
                      >
                        {showOtherLanguagesCalc
                          ? 'Ẩn 6 ngoại ngữ mở rộng'
                          : '+ Đủ 7 ngoại ngữ: Hiện thêm 6 ngoại ngữ (Nga, Pháp, Trung, Đức, Nhật, Hàn)'}
                      </button>
                    </div>

                    {/* Complete Aptitude Group (H, V, N, M, T, R, S) */}
                    <div className="p-3.5 rounded-[2px] border border-hairline bg-[#F8FAFC] space-y-2">
                      <div className="text-xs font-extrabold uppercase text-brand-deep">
                        Môn Năng khiếu (Khối H, V, N, M, T, R, S):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white">
                          <label className="block text-xs font-bold text-[#0F172A] mb-1">
                            Vẽ / Mỹ thuật / Hình họa (H, V)
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0–10"
                            value={calcDrafts['apt:art'] ?? (candidateInput.artDrawing10 ?? '')}
                            onChange={(e) =>
                              handleCalcValidatedText('apt:art', e.target.value, 0, 10, 'Vẽ / Mỹ thuật', (val) =>
                                setCandidateInput((prev) => ({ ...prev, artDrawing10: val }))
                              )
                            }
                            onBlur={() => handleCalcDraftBlur('apt:art')}
                            className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-semibold"
                          />
                        </div>
                        <div className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white">
                          <label className="block text-xs font-bold text-[#0F172A] mb-1">
                            Âm nhạc / Sân khấu / Mầm non / Báo chí (N, S, M, R)
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0–10"
                            value={calcDrafts['apt:perf'] ?? (candidateInput.performanceArt10 ?? '')}
                            onChange={(e) =>
                              handleCalcValidatedText('apt:perf', e.target.value, 0, 10, 'Năng khiếu biểu diễn', (val) =>
                                setCandidateInput((prev) => ({ ...prev, performanceArt10: val }))
                              )
                            }
                            onBlur={() => handleCalcDraftBlur('apt:perf')}
                            className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-semibold"
                          />
                        </div>
                        <div className="p-2.5 rounded-[2px] border border-[#D8DDE2] bg-white">
                          <label className="block text-xs font-bold text-[#0F172A] mb-1">
                            Thể dục thể thao (T)
                          </label>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0–10"
                            value={calcDrafts['apt:sports'] ?? (candidateInput.sports10 ?? '')}
                            onChange={(e) =>
                              handleCalcValidatedText('apt:sports', e.target.value, 0, 10, 'Thể dục thể thao', (val) =>
                                setCandidateInput((prev) => ({ ...prev, sports10: val }))
                              )
                            }
                            onBlur={() => handleCalcDraftBlur('apt:sports')}
                            className="w-full px-2.5 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-sm font-semibold"
                          />
                        </div>
                      </div>
                    </div>

                    {top3OptimalCombos.length > 0 && (
                      <div className="p-4 rounded-[2px] bg-surface-tint border border-brand-tint space-y-2.5">
                        <div className="font-bold text-sm text-brand-deep flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4" aria-hidden="true" />
                            <span>Top 3 tổ hợp tối ưu (bấm để áp dụng):</span>
                          </span>
                          {top3OptimalCombos[0]?.formulaApplied && (
                            <span className="text-xs font-mono bg-white px-2 py-0.5 rounded-[2px] border border-brand-tint">
                              Đã tính theo công thức của ngành đang chọn
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          {top3OptimalCombos.map((item, idx) => (
                            <button
                              key={item.codes.join('/')}
                              type="button"
                              onClick={() => {
                                setSelectedComboCode(item.code);
                                syncComboSlotsFromInput(item.code, candidateInput);
                                setSubjectInputMode('combo');
                              }}
                              className="p-3 rounded-[2px] border border-brand-tint bg-white hover:bg-surface-subhead text-left cursor-pointer"
                            >
                              <div className="flex justify-between font-mono font-extrabold text-sm text-brand-deep">
                                <span>#{idx + 1} · {item.codes.slice(0, 3).join(' / ')}</span>
                                <span className="tabular-nums">{item.total.toFixed(2)}đ</span>
                              </div>
                              <div className="text-xs text-[#475569] truncate mt-1">
                                {item.subjects.join(' + ')}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Separate Assessment Exams (HSA / V-ACT / TSA / BCA / SAT) */}
                {(needsSeparateExamInput || showSeparateExamsCalc) ? (
                  <div className="p-3 rounded-[2px] border border-brand-tint bg-surface-tint space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-brand-deep text-[11px] uppercase">
                        Điểm Kỳ thi ĐGNL / ĐGTD / Bộ Công an / Chứng chỉ Quốc tế
                      </span>
                      {!needsSeparateExamInput && (
                        <button
                          type="button"
                          onClick={() => setShowSeparateExamsCalc(false)}
                          className="text-[11px] font-semibold text-[#475569] hover:underline cursor-pointer"
                        >
                          Thu gọn
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <div>
                        <label className="block text-[11px] font-semibold text-brand-deep mb-1">HSA (0–150):</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="0–150"
                          value={calcDrafts['hsa'] ?? (candidateInput.dgnlHsa150 ?? '')}
                          onChange={(e) =>
                            handleCalcValidatedText('hsa', e.target.value, 0, 150, 'HSA', (val) =>
                              setCandidateInput((prev) => ({ ...prev, dgnlHsa150: val }))
                            )
                          }
                          onBlur={() => handleCalcDraftBlur('hsa')}
                          className="w-full px-2 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-brand-deep mb-1">V-ACT (0–1200):</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="0–1200"
                          value={calcDrafts['vact'] ?? (candidateInput.dgnlVact1200 ?? '')}
                          onChange={(e) =>
                            handleCalcValidatedText('vact', e.target.value, 0, 1200, 'V-ACT', (val) =>
                              setCandidateInput((prev) => ({ ...prev, dgnlVact1200: val }))
                            )
                          }
                          onBlur={() => handleCalcDraftBlur('vact')}
                          className="w-full px-2 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-brand-deep mb-1">TSA (0–100):</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="0–100"
                          value={calcDrafts['tsa'] ?? (candidateInput.tsaBka100 ?? '')}
                          onChange={(e) =>
                            handleCalcValidatedText('tsa', e.target.value, 0, 100, 'TSA', (val) =>
                              setCandidateInput((prev) => ({ ...prev, tsaBka100: val }))
                            )
                          }
                          onBlur={() => handleCalcDraftBlur('tsa')}
                          className="w-full px-2 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-brand-deep mb-1">Bài thi BCA (0–100):</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="0–100"
                          value={calcDrafts['btbca'] ?? (candidateInput.btbca100 ?? '')}
                          onChange={(e) =>
                            handleCalcValidatedText('btbca', e.target.value, 0, 100, 'Bài thi BCA', (val) =>
                              setCandidateInput((prev) => ({ ...prev, btbca100: val }))
                            )
                          }
                          onBlur={() => handleCalcDraftBlur('btbca')}
                          className="w-full px-2 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold text-brand-deep mb-1">SAT (400–1600):</label>
                        <input
                          type="text"
                          inputMode="decimal"
                          placeholder="400–1600"
                          value={calcDrafts['sat'] ?? (candidateInput.satScore1600 ?? '')}
                          onChange={(e) =>
                            handleCalcValidatedText('sat', e.target.value, 400, 1600, 'SAT', (val) =>
                              setCandidateInput((prev) => ({ ...prev, satScore1600: val }))
                            )
                          }
                          onBlur={() => handleCalcDraftBlur('sat')}
                          className="w-full px-2 py-1.5 rounded-[2px] border border-[#CBD5E1] bg-white font-mono text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => setShowSeparateExamsCalc(true)}
                      className="text-xs font-bold text-brand hover:underline cursor-pointer"
                    >
                      + Nhập điểm ĐGNL (HSA, V-ACT), ĐGTD (TSA), Bài thi Bộ Công an hoặc SAT
                    </button>
                  </div>
                )}

                {/* Priority, IELTS & CAND Controls */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#D8DDE2] items-end">
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1 whitespace-nowrap truncate">
                      IELTS (0–9.0):
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="vd: 6,5"
                      value={calcDrafts['ielts'] ?? (candidateInput.ieltsScore ?? '')}
                      onChange={(e) =>
                        handleCalcValidatedText('ielts', e.target.value, 0, 9, 'IELTS', (val) =>
                          setCandidateInput((prev) => ({ ...prev, ieltsScore: val }))
                        )
                      }
                      onBlur={() => handleCalcDraftBlur('ielts')}
                      className="w-full h-[36px] px-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1 whitespace-nowrap truncate">
                      Điểm cộng (0–3.0):
                    </label>
                    <input
                      type="text"
                      inputMode="decimal"
                      placeholder="0–3,0"
                      value={calcDrafts['bonus'] ?? (candidateInput.rawIncentiveBonus ?? '')}
                      onChange={(e) =>
                        handleCalcValidatedText('bonus', e.target.value, 0, 3, 'Điểm cộng', (val) =>
                          setCandidateInput((prev) => ({ ...prev, rawIncentiveBonus: val ?? 0 }))
                        )
                      }
                      onBlur={() => handleCalcDraftBlur('bonus')}
                      className="w-full h-[36px] px-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm font-semibold tabular-nums"
                    />
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1 whitespace-nowrap truncate">
                      Khu vực ưu tiên:
                    </label>
                    <select
                      value={candidateInput.priorityRegionCode}
                      onChange={(e) =>
                        setCandidateInput((prev) => ({ ...prev, priorityRegionCode: e.target.value as any }))
                      }
                      className="w-full h-[36px] px-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm"
                    >
                      <option value="KV1">KV1 (+0.75đ)</option>
                      <option value="KV2-NT">KV2-NT (+0.50đ)</option>
                      <option value="KV2">KV2 (+0.25đ)</option>
                      <option value="KV3">KV3 (+0.00đ)</option>
                    </select>
                  </div>
                  <div className="min-w-0">
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1 whitespace-nowrap truncate">
                      Đối tượng ưu tiên:
                    </label>
                    <select
                      value={candidateInput.priorityObjectCode}
                      onChange={(e) =>
                        setCandidateInput((prev) => ({ ...prev, priorityObjectCode: e.target.value as any }))
                      }
                      className="w-full h-[36px] px-2.5 rounded-[2px] border border-[#CBD5E1] bg-white text-sm"
                    >
                      <option value="NONE">Không có (0.00)</option>
                      <option value="DT_01">ĐT 01–03 (UT1: +2.0đ)</option>
                      <option value="DT_05">ĐT 04–06 (UT2: +1.0đ)</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Right 4 Columns: Result Panel (Flattened Ledger) */}
            <div className="lg:col-span-4 rounded-[2px] border-2 border-brand bg-white overflow-hidden">
              <div className="px-4 py-3 bg-brand-deep text-white flex items-center justify-between">
                <span className="font-extrabold uppercase">KẾT QUẢ TÍNH TOÁN</span>
                <span className="px-2 py-0.5 rounded-[2px] bg-white text-brand-deep font-mono font-bold text-[11px]">
                  THANG {isScale100Record ? 100 : selectedRecord?.scale_max || 30}
                </span>
              </div>

              <div className="p-4 space-y-3">
                {!selectedRecord || !result ? (
                  <div className="p-4 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-center font-semibold">
                    Chưa có bản ghi hoặc có lỗi nhập điểm cần sửa.
                  </div>
                ) : (() => {
                  const isCalculated = Boolean(result.isCalculated && result.hasRequiredInputs);
                  const finalScore = result.officialAdmissionsScore ?? 0;
                  const cutoffVal =
                    typeof selectedRecord.audited_official_cutoff === 'number' &&
                    selectedRecord.audited_official_cutoff > 0
                      ? selectedRecord.audited_official_cutoff
                      : null;
                  const diff =
                    cutoffVal !== null && isCalculated
                      ? Number((finalScore - cutoffVal).toFixed(2))
                      : null;

                  return (
                    <>
                      {!isCalculated && (
                        <div className="p-2.5 rounded-[2px] bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E] text-[11px]">
                          Chưa nhập đủ điểm: {result.missingInputs.join(', ') || 'điểm thành phần'}.
                        </div>
                      )}

                      <div className="text-center py-3 rounded-[2px] bg-surface-tint border border-brand-tint">
                        <div className="text-[11px] font-bold uppercase text-[#475569]">
                          Điểm Xét Tuyển Chính Thức
                        </div>
                        <div className="text-4xl font-extrabold text-brand-deep mt-1 tabular-nums">
                          {isCalculated ? finalScore.toFixed(2) : '--'}
                        </div>
                      </div>

                      <div className="border border-hairline rounded-[2px] bg-[#F8FAFC] divide-y divide-hairline">
                        <div className="flex justify-between px-3 py-2">
                          <span>Điểm nền ({selectedComboCode}):</span>
                          <span className="font-bold tabular-nums">
                            {isCalculated ? result.rawScore.toFixed(2) : '--'}
                          </span>
                        </div>
                        <div className="flex justify-between px-3 py-2">
                          <span>Điểm thưởng / CCNN:</span>
                          <span className="font-bold text-[#166534] tabular-nums">
                            {isCalculated ? `+${result.bonusEffective.toFixed(2)}` : '--'}
                          </span>
                        </div>
                        <div className="flex justify-between px-3 py-2">
                          <span>Ưu tiên thực nhận (TT 06):</span>
                          <span className="font-bold text-brand-deep tabular-nums">
                            {isCalculated ? `+${result.effectivePriority.toFixed(2)}` : '--'}
                          </span>
                        </div>
                      </div>

                      <div className="p-3 rounded-[2px] border border-hairline bg-[#F8FAFC] space-y-1.5">
                        <div className="flex justify-between">
                          <span className="font-semibold">Điểm chuẩn tham chiếu:</span>
                          <span className="font-bold tabular-nums">
                            {cutoffVal !== null ? `${cutoffVal}đ` : 'Chưa có'}
                          </span>
                        </div>
                        {isCandSelected &&
                          (typeof selectedRecord.cutoff_male === 'number' ||
                            typeof selectedRecord.cutoff_female === 'number') && (
                            <div className="flex justify-between text-[11px] text-brand-deep font-semibold">
                              <span>Nam: {selectedRecord.cutoff_male ?? '--'}đ</span>
                              <span>Nữ: {selectedRecord.cutoff_female ?? '--'}đ</span>
                            </div>
                          )}
                        <div className="flex justify-between">
                          <span className="font-semibold">Chênh lệch:</span>
                          <span
                            className={`font-bold tabular-nums ${
                              diff === null ? 'text-[#475569]' : diff >= 0 ? 'text-[#166534]' : 'text-[#991B1B]'
                            }`}
                          >
                            {diff === null ? '--' : `${diff >= 0 ? '+' : ''}${diff.toFixed(2)}đ`}
                          </span>
                        </div>
                        {diff !== null && (
                          <div
                            className={`mt-1 p-2 rounded-[2px] text-center font-bold flex items-center justify-center gap-1 ${
                              diff >= 0
                                ? 'bg-[#DCFCE7] text-[#166534]'
                                : 'bg-[#FEE2E2] text-[#991B1B]'
                            }`}
                          >
                            {diff >= 0 ? (
                              <>
                                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                <span>ĐẠT NGƯỠNG ĐIỂM CHUẨN</span>
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                                <span>CHƯA ĐẠT NGƯỠNG ĐIỂM CHUẨN</span>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
