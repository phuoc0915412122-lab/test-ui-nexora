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

const sysMod = await loadTs('src/config/systemVersion.ts');
const tuitionMod = await loadTs('src/utils/tuitionProfileResolver.ts');
const instMod = await loadTs('src/data/auditedInstitutionsData.ts');
const scoringMod = await loadTs('src/data/auditedMajorScoringDatabase.ts');
const catalogMod = await loadTs('src/data/structuredAdmissionsCatalog.ts');

// 1. Version bump
assert.ok(sysMod.SYSTEM_UPDATE_COUNT >= 95, `SYSTEM_UPDATE_COUNT must be >= 95, got ${sysMod.SYSTEM_UPDATE_COUNT}`);

// 2. YPB official tuition ceiling fixed (35 - 58 tr/nam, not 65)
const ypb = instMod.AUDITED_INSTITUTIONS_300.find((s) => s.code === 'YPB');
assert.ok(ypb, 'YPB institution missing');
const ypbTuition = tuitionMod.getVerifiedSchoolTuitionProfile(ypb);
assert.equal(ypbTuition.shortRange, '35 – 58 triệu/năm', `Expected YPB 35 - 58 tr/năm, got ${ypbTuition.shortRange}`);
assert.ok(!ypbTuition.standardDesc.includes('65 triệu'), 'YPB must not cite 65 triệu/năm');

// 3. Branch-specific records for NTH Quảng Ninh (23,0) & TCT Hòa An / Sóc Trăng
const db = scoringMod.AUDITED_MAJOR_METHOD_SCORING_DB;
const nthQnRecs = db.filter((r) => r.institution_code === 'NTH' && /quảng ninh/i.test(String(r.campus_location)));
assert.equal(nthQnRecs.length, 2, `Expected 2 NTH Quảng Ninh records, got ${nthQnRecs.length}`);
for (const r of nthQnRecs) {
  assert.equal(r.audited_official_cutoff, 23, `Expected NTH-QN cutoff 23, got ${r.audited_official_cutoff}`);
}
const tctHoaAn = db.filter((r) => r.institution_code === 'TCT' && /hòa an/i.test(String(r.campus_location)));
const tctSocTrang = db.filter((r) => r.institution_code === 'TCT' && /sóc trăng/i.test(String(r.campus_location)));
assert.ok(tctHoaAn.length >= 6, `Expected >=6 TCT Hòa An records, got ${tctHoaAn.length}`);
assert.ok(tctSocTrang.length >= 4, `Expected >=4 TCT Sóc Trăng records, got ${tctSocTrang.length}`);

// 4. Core combo tie-breaking: equal scores across Toán, Văn, Sử, Địa MUST pick C00, never A07
const book = catalogMod.createEmptySemesterGradebook();
for (const key of ['math', 'literature', 'history', 'geography']) {
  book[key] = { notStudied: false, hk1_10: 8, hk2_10: 8, hk1_11: 8, hk2_11: 8, hk1_12: 8, hk2_12: 8 };
}
const summary = catalogMod.analyzeSemesterGradebook(book, {}, ['history', 'geography']);
assert.equal(summary.primaryComboCode, 'C00', `Expected C00 tie-break winner over A07, got ${summary.primaryComboCode}`);
assert.equal(summary.grade12ComboScore, 24, `Expected 24 total, got ${summary.grade12ComboScore}`);

// Also verify single-score fallback with 8 across all 4 subjects
const summarySingle = catalogMod.analyzeSemesterGradebook(
  catalogMod.createEmptySemesterGradebook(),
  { math: 8, literature: 8, history: 8, geography: 8 },
  ['history', 'geography'],
);
assert.equal(summarySingle.primaryComboCode, 'C00', `Expected C00 in THPT fallback, got ${summarySingle.primaryComboCode}`);

// 5. UI source guards: branch filter, SDG 10 low-income filters, jargon cleanup
const checkFile = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

const detailSrc = checkFile('src/features/schools/SchoolDetailPage.tsx');
assert.ok(detailSrc.includes('isShowingSeparateBranchRecords'), 'SchoolDetailPage must separate branch records');

const dirSrc = checkFile('src/features/schools/SchoolsDirectoryPage.tsx');
for (const token of ['UNDER_20', 'FROM_20_TO_35', 'OVER_35', 'supportOnlyFilter', 'Hỗ trợ vùng / Giảm phí / Học bổng']) {
  assert.ok(dirSrc.includes(token), `Missing SDG 10 filter token ${token} in SchoolsDirectoryPage`);
}

assert.ok(!checkFile('src/ui/PortalHeader.tsx').includes('Nguồn pháp lý & đối soát'), 'PortalHeader jargon must be cleaned');
assert.ok(!checkFile('src/data/admissionsApplicationGuides.ts').includes('bản ghi phương thức đã đối soát'), 'Application guide jargon must be cleaned');
assert.ok(!checkFile('src/services/unifiedSearchEngine.ts').includes('Chưa có bản ghi đối soát'), 'Search engine jargon must be cleaned');
assert.ok(!checkFile('src/services/copilotProfileHelpers.ts').includes('Trường đối soát phù hợp'), 'Copilot jargon must be cleaned');

console.log('ALL BUILD #95 SDG10 REGRESSION CHECKS PASSED (5/5 groups)');
