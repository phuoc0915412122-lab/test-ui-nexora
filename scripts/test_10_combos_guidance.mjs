#!/usr/bin/env node
/**
 * Automated verification for Build #92 Rev 2:
 * - Verifies all 10 target combinations (A00, A01, B00, C00, D01, D07, C01, D14, A02, C04)
 *   resolve accurately in analyzeSemesterGradebook (never falling back to A00 · 0đ).
 * - Verifies requestGeminiDossierDiagnosis local fallback returns combo-matched majors,
 *   excludes pure-aptitude leaks when no aptitude scores are provided, and emits differentiated matchScores.
 * - Verifies findTop3CombinationsForCandidate applies weighted formulas (BKA F02_MATH_X2_30)
 *   and supports aptitude subjects (H/V/N/M/T).
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nexora-10combo-'));
const bundleFile = path.join(tmpDir, 'bundle.mjs');

const entryCode = `
export {
  analyzeSemesterGradebook,
  createEmptySemesterGradebook,
} from './src/data/structuredAdmissionsCatalog.ts';
export {
  requestGeminiDossierDiagnosis,
  computeAvailableComboScores,
  isAptitudeOnlyMajor,
} from './src/services/geminiService.ts';
export {
  createEmptyCalculatorInput,
  findTop3CombinationsForCandidate,
} from './src/utils/calculatorHelpers.ts';
`;
const entryPath = path.join(process.cwd(), '.tmp_test_10_combos_entry.ts');

try {
  fs.writeFileSync(entryPath, entryCode, 'utf8');
  execFileSync(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    [
      'esbuild',
      entryPath,
      '--bundle',
      '--platform=node',
      '--format=esm',
      `--outfile=${bundleFile}`,
      '--log-level=error',
    ],
    { stdio: 'inherit', shell: process.platform === 'win32' }
  );

  // Stub fetch so requestGeminiDossierDiagnosis exercises deterministic engine without external network calls
  globalThis.fetch = async () => new Response(JSON.stringify({ error: 'Offline test' }), { status: 503 });

  const mod = await import(pathToFileURL(bundleFile).href);

  const CASES = [
    { combo: 'A00', subjects: { math: 8.5, physics: 8.5, chemistry: 8.5 }, expectedSum: 25.5 },
    { combo: 'A01', subjects: { math: 8.5, physics: 8.5, english: 8.5 }, expectedSum: 25.5 },
    { combo: 'B00', subjects: { math: 8.5, chemistry: 8.5, biology: 8.5 }, expectedSum: 25.5 },
    { combo: 'C00', subjects: { literature: 8.5, history: 8.5, geography: 8.5 }, expectedSum: 25.5 },
    { combo: 'D01', subjects: { math: 8.5, literature: 8.5, english: 8.5 }, expectedSum: 25.5 },
    { combo: 'D07', subjects: { math: 8.5, chemistry: 8.5, english: 8.5 }, expectedSum: 25.5 },
    { combo: 'C01', subjects: { literature: 8.5, math: 8.5, physics: 8.5 }, expectedSum: 25.5 },
    { combo: 'D14', subjects: { literature: 8.5, history: 8.5, english: 8.5 }, expectedSum: 25.5 },
    { combo: 'A02', subjects: { math: 8.5, physics: 8.5, biology: 8.5 }, expectedSum: 25.5 },
    { combo: 'C04', subjects: { literature: 8.5, math: 8.5, geography: 8.5 }, expectedSum: 25.5 },
  ];

  for (const tc of CASES) {
    // 1. Check THPT fallback input mode
    const thptSummary = mod.analyzeSemesterGradebook(
      mod.createEmptySemesterGradebook(),
      tc.subjects,
      ['physics', 'chemistry']
    );
    assert.equal(thptSummary.primaryComboCode, tc.combo, `THPT combo mismatch for ${tc.combo}: got ${thptSummary.primaryComboCode}`);
    assert.equal(thptSummary.grade12ComboScore, tc.expectedSum, `THPT sum mismatch for ${tc.combo}`);

    // 2. Check Học bạ 6 HK mode
    const book = mod.createEmptySemesterGradebook();
    for (const [sub, score] of Object.entries(tc.subjects)) {
      book[sub].hk1_12 = score;
      book[sub].hk2_12 = score;
    }
    const hbSummary = mod.analyzeSemesterGradebook(book, {}, ['physics', 'chemistry']);
    assert.equal(hbSummary.primaryComboCode, tc.combo, `HB combo mismatch for ${tc.combo}: got ${hbSummary.primaryComboCode}`);
    assert.equal(hbSummary.grade12ComboScore, tc.expectedSum, `HB sum mismatch for ${tc.combo}`);

    // 3. Check Dossier Diagnosis local filtering: 0 aptitude leaks, 100% combo overlap, differentiated scores
    const avail = mod.computeAvailableComboScores(tc.subjects, {});
    assert.ok(avail[tc.combo] > 0, `computeAvailableComboScores missed ${tc.combo}`);
    const res = await mod.requestGeminiDossierDiagnosis({
      scores: tc.subjects,
      aptitudeScores: {},
      careerInterests: '',
      careerStrengths: '',
      careerWeaknesses: '',
      dominantRiasec: '',
      riasec: { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 },
      gradebookSummary: thptSummary,
    });
    assert.equal(res.success, true);
    const recs = res.diagnosis?.recommendations || [];
    assert.ok(recs.length >= 6, `Expected >= 6 recommendations for ${tc.combo}, got ${recs.length}`);
    for (const r of recs) {
      assert.equal(
        mod.isAptitudeOnlyMajor({ name: r.name, admissionsCombos: r.suitableCombos }),
        false,
        `Aptitude major "${r.name}" leaked into ${tc.combo} diagnosis!`
      );
      assert.ok(
        Array.isArray(r.suitableCombos) && r.suitableCombos.some((c) => avail[c] > 0),
        `Recommended major "${r.name}" for ${tc.combo} does not accept ${Object.keys(avail).join(',')}`
      );
    }
    const distinctScores = new Set(recs.map((r) => r.matchScore));
    assert.ok(distinctScores.size >= 2, `Expected differentiated matchScores for ${tc.combo}, got [${recs.map((r) => r.matchScore)}]`);
  }

  // 4. Verify Calculator Weighted Top 3 (BKA IT1 F07_MATH_DOUBLE_30) + Aptitude Top 3
  const calcInput = mod.createEmptyCalculatorInput();
  calcInput.thptScores.math = 9;
  calcInput.thptScores.physics = 9;
  calcInput.thptScores.chemistry = 8;
  calcInput.thptScores.literature = 7;
  calcInput.thptScores.english = 8.5;
  const bkaTop3 = mod.findTop3CombinationsForCandidate(calcInput, {
    formula_id: 'F07_MATH_DOUBLE_30',
    institution_code: 'BKA',
    audited_official_scale: 'THANG_30',
    scale_max: 30,
  });
  assert.ok(bkaTop3.length === 3, 'Expected 3 Top combos');
  const a01Top = bkaTop3.find((x) => x.codes.includes('A01'));
  const a00Top = bkaTop3.find((x) => x.codes.includes('A00'));
  assert.ok(a01Top && Math.abs(a01Top.total - 26.63) <= 0.01, `Expected BKA F07 weighted A01 ~ 26.63, got ${a01Top?.total}`);
  assert.ok(a00Top && Math.abs(a00Top.total - 26.25) <= 0.01, `Expected BKA F07 weighted A00 = 26.25, got ${a00Top?.total}`);

  const aptInput = mod.createEmptyCalculatorInput();
  aptInput.thptScores.literature = 8;
  aptInput.thptScores.math = 8;
  aptInput.artDrawing10 = 9.5;
  const aptTop3 = mod.findTop3CombinationsForCandidate(aptInput, null);
  assert.ok(
    aptTop3.some((x) => x.codes.some((c) => /^[HV]/i.test(c))),
    'Expected H or V aptitude combo when artDrawing10 + Math/Lit entered'
  );

  console.log('test_10_combos_guidance: PASS (10/10 combos exact + 0 aptitude leaks + BKA weighted Top 3 verified).');
} finally {
  fs.rmSync(entryPath, { force: true });
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
