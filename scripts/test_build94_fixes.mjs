import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const root = path.resolve(__dirname, '..');

function findEsbuildMain() {
  const candidates = [
    path.join(root, 'node_modules/esbuild/lib/main.js'),
    path.join(root, 'node_modules/.pnpm/node_modules/esbuild/lib/main.js'),
  ];
  const direct = candidates.find((p) => fs.existsSync(p));
  if (direct) return direct;
  for (const store of ['.deno', '.pnpm']) {
    const storeDir = path.join(root, 'node_modules', store);
    if (!fs.existsSync(storeDir)) continue;
    for (const entry of fs.readdirSync(storeDir)) {
      if (entry.startsWith('esbuild@')) {
        const candidate = path.join(storeDir, entry, 'node_modules/esbuild/lib/main.js');
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  throw new Error('Could not locate esbuild main.js');
}

const { buildSync } = await import('file://' + findEsbuildMain().replace(/\\/g, '/'));

async function loadTs(relPath) {
  const res = buildSync({
    entryPoints: [path.join(root, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const dirMod = await loadTs('src/utils/campusDirectoryEntries.ts');
const curMod = await loadTs('src/services/curriculumService.ts');
const scoringMod = await loadTs('src/data/auditedMajorScoringDatabase.ts');
const instMod = await loadTs('src/data/auditedInstitutionsData.ts');
const histMod = await loadTs('src/data/historicalCutoffs3Years.ts');
const tuitionMod = await loadTs('src/utils/tuitionProfileResolver.ts');
const geminiMod = await loadTs('src/services/geminiService.ts');
const catalogMod = await loadTs('src/services/careerCatalog.ts');
const sysMod = await loadTs('src/config/systemVersion.ts');

// 1. Version bump
assert.ok(sysMod.SYSTEM_UPDATE_COUNT >= 94, `SYSTEM_UPDATE_COUNT must be >= 94, got ${sysMod.SYSTEM_UPDATE_COUNT}`);

// 2. BKA IT1 / IT-E10 / TSA non-inverted cutoffs
const db = scoringMod.AUDITED_MAJOR_METHOD_SCORING_DB;
const it1 = db.find((r) => r.record_id === 'BKA_IT1_PT100');
const ite10 = db.find((r) => r.record_id === 'BKA_ITE10_PT100');
const it1Tsa = db.find((r) => r.record_id === 'BKA_IT1_PT402_TSA');
assert.ok(it1 && ite10 && it1Tsa, 'Missing BKA IT records');
assert.equal(ite10.audited_official_cutoff, 29.54, `Expected BKA IT-E10 THPT = 29.54, got ${ite10.audited_official_cutoff}`);
assert.equal(it1.audited_official_cutoff, 29.27, `Expected BKA IT1 THPT = 29.27, got ${it1.audited_official_cutoff}`);
assert.equal(it1Tsa.audited_official_cutoff, 79.26, `Expected BKA IT1 TSA = 79.26, got ${it1Tsa.audited_official_cutoff}`);

// 3. YPB / YTB / MTH summary + distinct tuition profiles
const insts = instMod.AUDITED_INSTITUTIONS_300;
const ypb = insts.find((s) => s.code === 'YPB');
const ytb = insts.find((s) => s.code === 'YTB');
const mth = insts.find((s) => s.code === 'MTH');
assert.ok(ypb && ytb && mth, 'Missing YPB/YTB/MTH');
assert.notEqual(ypb.cutoff_2026_summary, ytb.cutoff_2026_summary, 'YPB & YTB cutoffs must be distinct');
assert.ok(mth.cutoff_2025_summary.includes('31,80'), 'MTH 2025 summary must include upper bound 31,80');

const tuitionYpb = tuitionMod.getVerifiedSchoolTuitionProfile(ypb);
const tuitionYtb = tuitionMod.getVerifiedSchoolTuitionProfile(ytb);
const tmu = insts.find((s) => s.code === 'TMU');
assert.notEqual(tuitionYpb.shortRange, tuitionYtb.shortRange, 'YPB & YTB tuition must differ');
if (tmu) {
  const tuitionTmu = tuitionMod.getVerifiedSchoolTuitionProfile(tmu);
  assert.ok(tuitionTmu.shortRange.includes('27,9'), `Expected TMU tuition starting 27,9, got ${tuitionTmu.shortRange}`);
}

// 4. Historical cutoffs sanitized (no raw URLs or template placeholder text)
const histMap = histMod.HISTORICAL_CUTOFFS_BY_CODE || {};
for (const entry of Object.values(histMap)) {
  for (const field of [entry.summary2025, entry.summary2026, entry.year2025?.note, entry.year2026?.note]) {
    if (typeof field === 'string') {
      assert.ok(!field.includes('http://') && !field.includes('https://'), `Raw URL leaked in historical summary: ${field}`);
      assert.ok(!field.includes('Đối chiếu Đề án'), `Template placeholder leaked in historical summary: ${field}`);
    }
  }
}

// 5. Official-only Curriculum Tab 3 + no GDPT 2018 in Preschool 7140201 + no synthetic CNTT10910
const bkaCur = curMod.getInstitutionCurriculum('BKA');
const tctCur = curMod.getInstitutionCurriculum('TCT');
const dtuCur = curMod.getInstitutionCurriculum('DTU');
const fptCur = curMod.getInstitutionCurriculum('FPT');
assert.ok(bkaCur.allMajors.some((m) => m.isOfficialCourseTable && m.courses.length > 0), 'BKA must have official curriculum');
assert.ok(tctCur.allMajors.some((m) => m.isOfficialCourseTable && m.courses.length > 0), 'TCT must have official curriculum');
const everyCurValid = [...bkaCur.allMajors, ...tctCur.allMajors, ...dtuCur.allMajors, ...fptCur.allMajors].every(
  (m) => (m.isOfficialCourseTable === true && m.courses.length > 0) || (m.isOfficialCourseTable === false && m.courses.length === 0),
);
assert.ok(everyCurValid, 'Every non-official major must have empty courses and official majors must have courses');
assert.ok(dtuCur.allMajors.every((m) => !m.isOfficialCourseTable && m.courses.length === 0), 'DTU non-official majors must not fabricate courses');
const allCurJson = JSON.stringify([bkaCur, tctCur, dtuCur, fptCur]);
assert.ok(!allCurJson.includes('CNTT10910') && !allCurJson.includes('CNTT498'), 'Synthetic CNTT10910/CNTT498 must be purged');
const preschool = [...tctCur.allMajors, ...dtuCur.allMajors].filter(
  (m) => String(m.majorCode || m.moetGroupCode || '').includes('7140201') || /mầm non/i.test(m.majorName),
);
for (const pm of preschool) {
  assert.ok(!JSON.stringify(pm).includes('GDPT 2018'), 'Preschool 7140201 must not mention GDPT 2018');
}

// 6. Search precision: "Quốc gia" & "Bách khoa" & NTH-QN branch
const qgHits = dirMod.filterCampusDirectoryEntries({ searchQuery: 'Quốc gia' });
assert.ok(qgHits.length >= 2, `Expected VNU hits for "Quốc gia", got ${qgHits.length}`);
const bkHits = dirMod.filterCampusDirectoryEntries({ searchQuery: 'Bách khoa' });
assert.ok(!bkHits.some((e) => e.institutionCode === 'MHN'), '"Bách khoa" address-only MHN must be excluded');
const nthQn = dirMod.getAllCampusDirectoryEntries().find((e) => e.entryKey === 'NTH_QUANG_NINH');
assert.ok(nthQn && (nthQn.branchCutoffSummary || '').includes('23,00'), 'NTH-QN must reflect Quang Ninh cutoff 23,00');

// 7a. Strict province + 1-per-institution dedupe (zero 4x CTU clones for Cần Thơ SP Ngữ văn)
const ctuRecRes = await geminiMod.requestGeminiUniversityRecommendations({
  majorName: 'Sư phạm Ngữ văn',
  comboCode: 'C00',
  selectedProvince: 'TP. Cần Thơ',
  candidateScore: 25.5,
  mbtiType: 'ESFJ',
});
assert.ok(ctuRecRes.success, `Expected success from Cần Thơ recommendations, got ${ctuRecRes.error}`);
assert.ok(ctuRecRes.schools.length >= 1 && ctuRecRes.schools.length <= 6, `Expected 1..6 Cần Thơ schools, got ${ctuRecRes.schools.length}`);
const ctuCodes = ctuRecRes.schools.map((r) => String(r.code).split('-')[0].toUpperCase());
assert.equal(new Set(ctuCodes).size, ctuRecRes.schools.length, `CTU multi-campus clones leaked: ${ctuCodes.join(',')}`);
assert.ok(ctuCodes.includes('TCT'), 'Expected TCT among Cần Thơ Sư phạm Ngữ văn recommendations');

// 7b. Nationwide 6-school uniqueness + exact chosen combo C00 + no 21.0 hardcoded wildcard
const recRes = await geminiMod.requestGeminiUniversityRecommendations({
  majorName: 'Sư phạm Ngữ văn',
  comboCode: 'C00',
  candidateScore: 25.5,
  mbtiType: 'ESFJ',
});
assert.ok(recRes.success, `Expected success from requestGeminiUniversityRecommendations, got ${recRes.error}`);
const recs = recRes.schools;
assert.equal(recs.length, 6, `Expected 6 recommendations nationwide, got ${recs.length}`);
const uniqueCodes = new Set(recs.map((r) => String(r.code).split('-')[0].toUpperCase()));
assert.equal(uniqueCodes.size, 6, `Expected 6 distinct institutions (no multi-campus clones), got ${[...uniqueCodes].join(',')}`);
assert.ok(recs.every((r) => typeof r.appliedCombo === 'string' && r.appliedCombo.length >= 3), 'Every recommendation must include appliedCombo');

// 8. Catalog deduplication ("An toàn thông tin" / "An toàn không gian mạng")
const duplicateNamed = catalogMod.CAREER_CATALOG.filter((m) => m.name.toLowerCase() === 'an toàn thông tin');
assert.ok(duplicateNamed.length <= 1, 'Duplicate exact-name major card must be consolidated');

// 9. Source guards for Build #94 UI fixes
const checkFile = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');
const panoramaSrc = checkFile('src/features/home/FuturePanoramaReportView.tsx');
assert.ok(!panoramaSrc.includes('bằng DeepSeek') && panoramaSrc.includes('Groq AI'), 'DeepSeek button label must be replaced with Groq AI');
assert.ok(checkFile('src/features/counselor/PrintDossierSheet.tsx').includes('print:block'), 'PrintDossierSheet must exist');
assert.ok(checkFile('src/features/home/GuidanceWizard.tsx').includes('<PrintDossierSheet'), 'GuidanceWizard must mount PrintDossierSheet');
assert.ok(checkFile('src/ui/ThreeCardShowcase.tsx').includes('useState(-1)'), 'ThreeCardShowcase must initialize activeIndex to -1');
assert.ok(!checkFile('src/ui/PortalTopBar.tsx').includes('#{SYSTEM_UPDATE_COUNT}'), 'PortalTopBar must not display #94 pill');
assert.ok(checkFile('src/ui/PortalTopBar.tsx').includes("'thi-truong': 'Tra cứu dữ liệu'"), 'PortalTopBar must map thi-truong to Tra cứu dữ liệu');
assert.ok(checkFile('src/features/legal/LegalSourcesPage.tsx').includes('whitespace-nowrap'), 'LegalSourcesPage SRC codes must use whitespace-nowrap');
assert.ok(!checkFile('src/features/labor/LaborPathwaysPage.tsx').includes('font-mono'), 'LaborPathwaysPage KPIs must not use font-mono');
const geminiSrc = checkFile('src/services/geminiService.ts');
const wildcardStart = geminiSrc.indexOf('const selectSixWithTraitWildcard');
const wildcardEnd = geminiSrc.indexOf('return [...primaryFive, wildcardItem];', wildcardStart);
const wildcardHead = geminiSrc.slice(wildcardStart, wildcardEnd + 40);
assert.ok(wildcardHead.includes('const realBenchmark = inst30Scores.length > 0') && !wildcardHead.includes('benchmark: 21.0'), 'traitFallbackInst must use real DB median cutoff rather than hardcoded 21.0');

console.log('ALL BUILD #94 REGRESSION CHECKS PASSED (9/9 groups)');
