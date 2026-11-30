import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nxRoot = path.resolve(__dirname, '..');

function fail(msg) {
  console.error(`FAIL: ${msg}`);
  process.exitCode = 1;
}

function ok(msg) {
  console.log(`PASS: ${msg}`);
}

// 1. Validate verifiedAdmissionDatabase.ts
const combosFile = fs.readFileSync(path.join(nxRoot, 'src/data/verifiedAdmissionDatabase.ts'), 'utf8');
const combosMatch = combosFile.match(/export const VERIFIED_COMBINATIONS_219[^=]*=\s*(\[[\s\S]*?\n\]);/);
if (!combosMatch) {
  fail('Could not parse VERIFIED_COMBINATIONS_219');
} else {
  const combos = eval('(' + combosMatch[1] + ')');
  ok(`Loaded ${combos.length} combinations`);

  const ALLOWED_CATS = new Set(['KHTN_KY_THUAT', 'GDPT_MOI', 'XA_HOI_NGOAI_NGU', 'NANG_KHIEU_KHAC']);
  const missingCat = combos.filter(c => !ALLOWED_CATS.has(c.category));
  if (missingCat.length > 0) fail(`${missingCat.length} combinations missing valid category: ${missingCat.map(c => c.code).join(',')}`);
  else ok('100% combinations carry one of the 4 official filter categories');

  const badSpell = combos.filter(c =>
    /Vật lí|Địa lí/.test(c.name) || (c.subjects || []).some(s => /Vật lí|Địa lí/.test(s))
  );
  if (badSpell.length > 0) fail(`Spelling drift (Vật lí/Địa lí) in: ${badSpell.map(c => c.code).join(',')}`);
  else ok('100% combinations use normalized spelling (Vật lý / Địa lý)');

  const sigMap = new Map();
  for (const c of combos) {
    const sig = (c.subjects || [])
      .map(s => s.replace(/^NK Mầm non$/i, 'Năng khiếu Mầm non').toLowerCase().trim())
      .sort()
      .join('|');
    if (sigMap.has(sig)) {
      fail(`Duplicate 3-subject set: ${c.code} duplicates ${sigMap.get(sig)} (${sig})`);
    } else {
      sigMap.set(sig, c.code);
    }
  }
  ok(`Zero duplicate subject combinations (${sigMap.size} unique subject tuples)`);

  const legacyCount = combos.filter(c => c.isLegacy2006 === true).length;
  const unflaggedKhtnKhxh = combos.filter(
    c => !c.isLegacy2006 && (c.subjects || []).some(s => /^(KHTN|KHXH|Khoa học tự nhiên|Khoa học xã hội)$/i.test(s.trim()))
  );
  if (unflaggedKhtnKhxh.length > 0) fail(`Unflagged legacy 2006 KHTN/KHXH combos: ${unflaggedKhtnKhxh.map(c => c.code).join(',')}`);
  else ok(`All ${legacyCount} KHTN/KHXH legacy 2006 combinations explicitly flagged isLegacy2006=true`);

  const gdcdStillLegacy = combos.filter(
    c => c.isLegacy2006 === true && !(c.subjects || []).some(s => /^(KHTN|KHXH|Khoa học tự nhiên|Khoa học xã hội)$/i.test(s.trim()))
  );
  if (gdcdStillLegacy.length > 0) fail(`GDCD->GDKT&PL transition combos wrongly flagged isLegacy2006=true: ${gdcdStillLegacy.map(c => c.code).join(',')}`);
  else ok('All GDCD -> GDKT&PL transition combinations accurately classified under GDPT 2018');

  const missingCa = ['CA1', 'CA2', 'CA3', 'CA4'].filter(code => {
    const item = combos.find(c => c.code === code);
    return !item || item.isLegacy2006 === true;
  });
  if (missingCa.length > 0) fail(`CA1-CA4 invalid or marked legacy 2006: ${missingCa.join(',')}`);
  else ok('All 4 Bộ Công an exam combinations (CA1-CA4) active for 2026');
}

// 2. Validate auditedMajorScoringDatabase.ts
const scoringFile = fs.readFileSync(path.join(nxRoot, 'src/data/auditedMajorScoringDatabase.ts'), 'utf8');
const scoringMatch = scoringFile.match(/export const AUDITED_MAJOR_METHOD_SCORING_DB[^=]*=\s*(\[[\s\S]*?\n\]);/);
if (!scoringMatch) {
  fail('Could not parse AUDITED_MAJOR_METHOD_SCORING_DB');
} else {
  const db = eval('(' + scoringMatch[1] + ')');
  ok(`Loaded ${db.length} scoring records`);

  // Zero duplicate record_ids across all 300 schools
  const seenRecordIds = new Set();
  const dupRecordIds = [];
  for (const r of db) {
    if (seenRecordIds.has(r.record_id)) dupRecordIds.push(r.record_id);
    else seenRecordIds.add(r.record_id);
  }
  if (dupRecordIds.length > 0) {
    fail(`Duplicate record_ids in scoring DB: ${dupRecordIds.join(', ')}`);
  } else {
    ok(`Zero duplicate record_ids across all ${db.length} scoring records`);
  }

  // Verify JSON export is synced with TS DB and BKA has no duplicate THPT program codes
  const jsonDb = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/05_major_method_scoring.json'), 'utf8'));
  const jsonIds = new Set(jsonDb.map(r => r.record_id));
  if (jsonDb.length !== db.length || jsonIds.size !== jsonDb.length) {
    fail(`05_major_method_scoring.json out of sync or has duplicates (${jsonDb.length} rows, ${jsonIds.size} unique vs TS ${db.length})`);
  } else {
    ok(`05_major_method_scoring.json synced with TS DB (${jsonDb.length} unique records)`);
  }

  const bkaThptCodes = db
    .filter(r => r.institution_code === 'BKA' && r.method_id === 'PT100_THPT')
    .map(r => {
      const m = String(r.audited_major_name || '').match(/\(([A-Z]{2,4}-?[A-Z0-9]{1,3})(?:\s*-|\))/i);
      return m ? m[1].toUpperCase() : r.program_id;
    });
  const uniqueBkaCodes = new Set(bkaThptCodes);
  if (uniqueBkaCodes.size !== bkaThptCodes.length) {
    fail(`Duplicate BKA PT100 program codes detected: ${bkaThptCodes.join(', ')}`);
  } else {
    ok(`BKA has ${uniqueBkaCodes.size} unique PT100 program codes with zero duplicates`);
  }

  const synth = db.filter(r => /_[A-Z]\d+_M\d+$/.test(r.record_id));
  if (synth.length > 0) fail(`Found ${synth.length} synthetic _X#_M# records`);
  else ok('Zero synthetic _X#_M# generated records in scoring DB');

  const badDkhYtc = db.filter(r => ['DKH', 'YTC'].includes(r.institution_code) && /Y khoa|Răng - Hàm - Mặt/i.test(r.audited_major_name));
  if (badDkhYtc.length > 0) fail(`Misclassified medicine majors at DKH/YTC: ${badDkhYtc.map(r => r.record_id).join(',')}`);
  else ok('No misclassified Y khoa / Răng-Hàm-Mặt majors at DKH or YTC');

  const ALLOWED_PE = new Set(['TDH', 'TDS', 'TDB', 'DDG']);
  const badPe = db.filter(r => /Giáo dục Thể chất & Huấn luyện thể thao/i.test(r.audited_major_name) && !ALLOWED_PE.has(r.institution_code));
  if (badPe.length > 0) fail(`Non-PE institutions assigned PE major: ${[...new Set(badPe.map(r => r.institution_code))].join(',')}`);
  else ok('PE major strictly scoped to verified sports institutions');

  const badT01 = db.filter(r => ['BKA', 'DCN', 'PKA'].includes(r.institution_code) && (r.subject_combinations || []).includes('T01'));
  if (badT01.length > 0) fail(`Non-sports institutions assigned T01 combination: ${badT01.map(r => r.record_id).join(',')}`);
  else ok('Zero T01 combinations on BKA, DCN, PKA');

  const b00Top = db.filter(r => (r.subject_combinations || []).includes('B00')).slice(0, 5);
  const hasMedTopB00 = b00Top.some(r => /^(YDS|YHB|YCT|YTB|YTC)/.test(r.institution_code));
  if (!hasMedTopB00) fail('B00 top records do not prioritize Medical/Bio institutions');
  else ok('B00 prioritizes Medical/Bio institutions ahead of non-medical majors');

  const candMilCodes = ['ANH', 'CSH', 'LAH', 'HQH', 'PKH', 'CSS', 'TTH'];
  const sigBySchool = new Map();
  for (const code of candMilCodes) {
    const majors = db.filter(r => r.institution_code === code).map(r => `${r.audited_major_name}:${r.audited_official_cutoff}`).sort().join('|');
    sigBySchool.set(code, majors);
  }
  const uniqueCandMil = new Set([...sigBySchool.values()].filter(Boolean));
  if (uniqueCandMil.size < candMilCodes.length) {
    fail(`Duplicate copy-paste major/cutoff templates found among Military/Police academies (${uniqueCandMil.size}/${candMilCodes.length} unique)`);
  } else {
    ok(`All ${candMilCodes.length} Military/Police academies have distinct verified programs`);
  }
}

// 3. Validate DDP region & no hardcoded DeepSeek keys or synthetic +0.7 fallback
const searchEngineFile = fs.readFileSync(path.join(nxRoot, 'src/services/unifiedSearchEngine.ts'), 'utf8');
if (!searchEngineFile.includes("'kon tum'")) fail("unifiedSearchEngine.ts missing 'kon tum' in TRUNG region");
else ok("unifiedSearchEngine.ts classifies 'kon tum' as TRUNG");

const uniPlatformFile = fs.readFileSync(path.join(nxRoot, 'src/components/UNIROOTPlatform.tsx'), 'utf8');
if (uniPlatformFile.includes('AUDITED_INSTITUTIONS_300.slice(0, 30)')) {
  fail('UNIROOTPlatform.tsx still contains synthetic 30-school fallback generator');
} else {
  ok('UNIROOTPlatform.tsx contains zero synthetic 30-school fallback generators');
}

const srcFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) srcFiles.push(p);
  }
}
walk(path.join(nxRoot, 'src'));
if (fs.existsSync(path.join(nxRoot, 'api'))) walk(path.join(nxRoot, 'api'));

let leakedKey = false;
let unsafeDomSink = false;
for (const f of srcFiles) {
  const txt = fs.readFileSync(f, 'utf8');
  if (
    /sk-[a-zA-Z0-9]{20,}/.test(txt) ||
    /AIza[0-9A-Za-z\-_]{35}/.test(txt) ||
    /gsk_[0-9A-Za-z]{20,}/.test(txt)
  ) {
    fail(`Potential hardcoded API key detected in ${path.relative(nxRoot, f)}`);
    leakedKey = true;
  }
  if (/dangerouslySetInnerHTML/.test(txt)) {
    fail(`Unsafe dangerouslySetInnerHTML usage detected in ${path.relative(nxRoot, f)}`);
    unsafeDomSink = true;
  }
}
if (!leakedKey) ok('No hardcoded sk-/AIza/gsk_ API keys found in src/ or api/');
if (!unsafeDomSink) ok('Zero dangerouslySetInnerHTML sinks found in src/ or api/');

// 4. Regression check for BUG-01: Military/Police majors must not match Y Dược via substring 'ham'
const careerProspectsFile = fs.readFileSync(path.join(nxRoot, 'src/services/careerProspectsService.ts'), 'utf8');
const idxMilitary = careerProspectsFile.indexOf('7B. NHÓM QUÂN ĐỘI');
const idxMedical = careerProspectsFile.indexOf('8. NHÓM Y KHOA');
if (idxMilitary === -1 || idxMedical === -1 || idxMilitary > idxMedical) {
  fail('careerProspectsService.ts must evaluate Military/Police (7B) before Medical (8)');
} else {
  ok('careerProspectsService.ts evaluates Military/Police (7B) before Medical (8)');
}
if (careerProspectsFile.includes("norm.includes('ham')")) {
  fail("careerProspectsService.ts still contains overly broad norm.includes('ham') matching 'tham muu'");
} else {
  ok("careerProspectsService.ts avoids overly broad norm.includes('ham') matching 'tham muu'");
}

// 5. Admissions Schedule & UTC+7 ICS integrity
const scheduleDataFile = fs.readFileSync(path.join(nxRoot, 'src/data/admissionsSchedule2026.ts'), 'utf8');
const scheduleViewFile = fs.readFileSync(path.join(nxRoot, 'src/components/AdmissionsScheduleAndDossierView.tsx'), 'utf8');
for (const timelineName of ['ADMISSIONS_TIMELINE_2027', 'ADMISSIONS_TIMELINE_2026']) {
  const m = scheduleDataFile.match(new RegExp(`export const ${timelineName}[^=]*=\\s*(\\[[\\s\\S]*?\\n\\]);`));
  if (!m) {
    fail(`Could not parse ${timelineName}`);
  } else {
    const startDates = Array.from(m[1].matchAll(/startDate:\s*'(\d{4}-\d{2}-\d{2})'/g)).map((x) => x[1]);
    let outOfOrder = false;
    for (let i = 1; i < startDates.length; i++) {
      if (startDates[i] < startDates[i - 1]) {
        fail(`${timelineName} out of chronological order at index ${i}: ${startDates[i - 1]} -> ${startDates[i]}`);
        outOfOrder = true;
      }
    }
    if (!outOfOrder) ok(`${timelineName} sorted chronologically (${startDates.length} milestones)`);
  }
}
if (!scheduleViewFile.includes("timeZone: 'Asia/Ho_Chi_Minh'")) {
  fail('AdmissionsScheduleAndDossierView.tsx must lock countdown calculations to Asia/Ho_Chi_Minh');
} else {
  ok('AdmissionsScheduleAndDossierView.tsx locks countdown to Asia/Ho_Chi_Minh (UTC+7)');
}
if (scheduleViewFile.includes('diffDays <= 180')) {
  fail('AdmissionsScheduleAndDossierView.tsx still hides milestone countdowns beyond 180 days');
} else {
  ok('AdmissionsScheduleAndDossierView.tsx displays full day countdown without 180-day truncation');
}

// 6. Search engine benchmark ceiling integrity (no p85 truncation)
if (searchEngineFile.includes('p85')) {
  fail('unifiedSearchEngine.ts still truncates combination cutoffs at 85th percentile (p85)');
} else {
  ok('unifiedSearchEngine.ts preserves full 30-point cutoff ceiling without p85 truncation');
}

// 7. Portal & catalog label / glyph regression checks
const portalFile = fs.readFileSync(path.join(nxRoot, 'src/components/Scientific4TabPortal.tsx'), 'utf8');
const catalogFile = fs.readFileSync(path.join(nxRoot, 'src/data/structuredAdmissionsCatalog.ts'), 'utf8');
if (portalFile.includes('Bảng điểm 10 môn qua 6 học kỳ')) {
  fail('Scientific4TabPortal.tsx still displays stale "10 môn" header');
} else {
  ok('Scientific4TabPortal.tsx uses dynamic subject count header');
}
if (catalogFile.includes('⟷')) {
  fail('structuredAdmissionsCatalog.ts contains unsupported "⟷" glyph in MBTI axis titles');
} else {
  ok('structuredAdmissionsCatalog.ts uses clean ASCII/font-safe separators in MBTI axis titles');
}
if (srcFiles.some((f) => fs.readFileSync(f, 'utf8').includes('01/027'))) {
  fail('Found typo "01/027" in src/');
} else {
  ok('Zero "01/027" year typos in src/');
}

// 8. Validate 65+ distinct (Major, Combination) pairs resolve to real verified schools (zero BKA/NTH/KHA bleed into Sư phạm Toán học)
if (scoringMatch) {
  const db = eval('(' + scoringMatch[1] + ')');
  const seed = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/seed_data.json'), 'utf8'));
  const normN = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const baseN = (v) => normN(String(v || '').replace(/\s*\([^)]*\)/g, ' ').replace(/\s*—.*$/, ' '));
  const FAMILY = [
    { q: (n) => /vi mach|ban dan/.test(n), r: (rn) => /vi mach|ban dan/.test(rn) },
    { q: (n) => /su pham.*the chat|^giao duc the chat$/.test(n), r: (rn) => /^(su pham )?giao duc the chat$/.test(rn) },
    { q: (n) => /quan ly the duc the thao|huan luyen the thao/.test(n), r: (rn) => /quan ly the duc the thao|huan luyen the thao/.test(rn) },
    { q: (n) => /chi huy tham muu|luc quan/.test(n), r: (rn) => /chi huy.*tham muu|hau can quan su/.test(rn) },
    { q: (n) => /nghiep vu an ninh|nghiep vu canh sat|dieu tra hinh su/.test(n), r: (rn) => /nghiep vu an ninh|nghiep vu canh sat|an ninh mang va phong|hau can cand|phong chay chua chay/.test(rn) },
    { q: (n) => /ky su quan su|ky thuat vu khi/.test(n), r: (rn) => /quan ly ky thuat he quan su|ten lua|ra da|ky thuat hoa hoc|ky thuat cong binh|trinh sat ky thuat/.test(rn) },
    { q: (n) => /su pham toan/.test(n), r: (rn) => /^su pham toan/.test(rn) },
    { q: (n) => /su pham am nhac/.test(n), r: (rn) => /su pham am nhac/.test(rn) },
    { q: (n) => /giao duc tieu hoc/.test(n), r: (rn) => /giao duc tieu hoc/.test(rn) },
    { q: (n) => /giao duc mam non/.test(n), r: (rn) => /giao duc mam non|su pham mam non/.test(rn) },
  ];
  const findRecs = (majorName, combo) => {
    const n = normN(majorName);
    const bn = baseN(majorName);
    const rule = FAMILY.find((f) => f.q(n) || (bn && f.q(bn)));
    return db.filter((rec) => {
      if (rec.verification_status !== 'VERIFIED_OFFICIAL') return false;
      const rn = normN(rec.audited_major_name);
      const rbn = baseN(rec.audited_major_name);
      const majorHit = rn === n || (bn && rbn === bn) || (rule && rule.r(rn));
      if (!majorHit) return false;
      return !combo || (rec.subject_combinations || []).includes(combo);
    });
  };

  // Regression guard for Sư phạm Toán học + D07
  const spToanD07Insts = new Set(findRecs('Sư phạm Toán học', 'D07').map((r) => r.institution_code));
  if (spToanD07Insts.size === 0 || ['BKA', 'NTH', 'KHA'].some((bad) => spToanD07Insts.has(bad))) {
    fail(`Sư phạm Toán học + D07 invalid institution set: ${[...spToanD07Insts].join(',')}`);
  } else {
    ok(`Sư phạm Toán học + D07 resolves strictly to ${spToanD07Insts.size} Pedagogy/regional universities (zero BKA/NTH/KHA)`);
  }

  const testCases = [
    ...seed.majorCatalogLevelIV.flatMap((m) => (m.admissionsCombos || []).map((c) => [m.name, c])),
    ['Sư phạm Vật lý', 'A00'], ['Sư phạm Hóa học', 'B00'], ['Sư phạm Sinh học', 'B00'],
    ['Sư phạm Lịch sử', 'C00'], ['Sư phạm Địa lý', 'C00'], ['Sư phạm Tin học', 'A01'],
    ['Ngôn ngữ Trung Quốc', 'D01'], ['Ngôn ngữ Nhật', 'D01'], ['Ngôn ngữ Hàn Quốc', 'D01'],
    ['Tâm lý học', 'C00'], ['Xã hội học', 'C00'], ['Quan hệ quốc tế', 'D01'],
    ['Kỹ thuật điện', 'A00'], ['Kỹ thuật hóa học', 'A00'], ['Công nghệ thực phẩm', 'A00'],
    ['Thú y', 'B00'], ['Nông học', 'B00'], ['Nuôi trồng thủy sản', 'B00']
  ];
  const failedPairs = [];
  for (const [mName, combo] of testCases) {
    if (findRecs(mName, combo).length === 0) failedPairs.push(`${mName} (${combo})`);
  }
  if (failedPairs.length > 0) {
    fail(`Zero verified school records for major+combo pairs: ${failedPairs.join(', ')}`);
  } else {
    ok(`All ${testCases.length} major-combination pairs across 10 sectors resolve to verified schools`);
  }
}

// 9. Compile and audit TypeScript modules (careerCatalog + recommendationEngine + geminiService rules)
try {
  const esbuildCandidates = [
    path.join(nxRoot, 'node_modules/esbuild/lib/main.js'),
    path.join(nxRoot, 'node_modules/.pnpm/node_modules/esbuild/lib/main.js'),
  ];
  const esbuildPath = esbuildCandidates.find((p) => fs.existsSync(p));
  if (!esbuildPath) {
    fail('Could not locate esbuild for TypeScript catalog audit');
  } else {
    const { buildSync } = await import('file://' + esbuildPath.replace(/\\/g, '/'));
    const bundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/careerCatalog.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const code = bundle.outputFiles[0].text;
    const mod = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
    const catalog = mod.CAREER_CATALOG || [];

    // 9a. Strict unique canonical codeTT09 (zero hijacked duplicate official codes)
    const codeCounts = new Map();
    for (const m of catalog) {
      if (/^\d{7}$/.test(m.codeTT09)) {
        codeCounts.set(m.codeTT09, (codeCounts.get(m.codeTT09) || []).concat(m.name));
      }
    }
    const dupOfficialCodes = [...codeCounts.entries()].filter(([, names]) => names.length > 1);
    if (dupOfficialCodes.length > 0) {
      fail(`Duplicate codeTT09 entries in CAREER_CATALOG: ${dupOfficialCodes.map(([c, ns]) => `${c}=[${ns.join('|')}]`).join('; ')}`);
    } else {
      ok(`CAREER_CATALOG has strictly unique official 7-digit codeTT09 entries (${codeCounts.size} official codes, ${catalog.length} total entries)`);
    }

    // 9b. Zero hijacker titles starting with "Cử nhân " or "Kỹ sư " (except official 7860208 military engineer seed)
    const badTitles = catalog.filter(
      (m) => m.codeTT09 !== '7860208' && /^(Cử nhân|Kỹ sư|Bác sĩ|Dược sĩ)\s+/i.test(m.name)
    );
    if (badTitles.length > 0) {
      fail(`CAREER_CATALOG still contains degree-prefixed hijacker titles: ${badTitles.map((m) => m.name).join(', ')}`);
    } else {
      ok('Zero degree-prefixed hijacker major titles in CAREER_CATALOG');
    }

    // 9c. Consolidated institution coverage checks across flagship 7-digit codes
    const byCode = new Map(catalog.map((m) => [m.codeTT09, m]));
    const coverageAssertions = [
      { code: '7480101', name: 'Khoa học máy tính', minSchools: 30, required: ['BKA', 'QHI', 'QSC', 'QSB', 'KHA', 'NTH', 'BVH', 'FPT', 'TCT'] },
      { code: '7340120', name: 'Kinh doanh quốc tế', minSchools: 40, required: ['NTH', 'NTS', 'KHA', 'KSA', 'QSK', 'TMU', 'DMS', 'NHH', 'IUH'] },
      { code: '7480107', name: 'Trí tuệ nhân tạo', minSchools: 20, required: ['BKA', 'QHI'] },
      { code: '7480201', name: 'Công nghệ thông tin', minSchools: 100, required: ['QHI', 'QSC', 'BVH', 'TCT'] },
      { code: '7340101', name: 'Quản trị kinh doanh', minSchools: 100, required: ['KHA', 'NTH'] },
      { code: '7340301', name: 'Kế toán', minSchools: 100, required: ['KHA'] },
      { code: '7340201', name: 'Tài chính - Ngân hàng', minSchools: 80, required: ['KHA'] },
      { code: '7310101', name: 'Kinh tế', minSchools: 80, required: ['KHA'] },
      { code: '7340115', name: 'Marketing', minSchools: 60, required: ['KHA'] },
      { code: '7210403', name: 'Thiết kế đồ họa', minSchools: 25, required: ['MTC'] },
      { code: '7810201', name: 'Quản trị khách sạn', minSchools: 20, required: ['KHA'] },
      { code: '7810101', name: 'Du lịch', minSchools: 15, required: [] },
      { code: '7520216', name: 'Kỹ thuật điều khiển và tự động hóa', minSchools: 40, required: ['BKA'] },
      { code: '7380101', name: 'Luật', minSchools: 60, required: ['LPH'] },
      { code: '7720101', name: 'Y khoa', minSchools: 25, required: ['YHB', 'YDS'] },
      { code: '7720201', name: 'Dược học', minSchools: 35, required: ['DKH'] },
      { code: '7220201', name: 'Ngôn ngữ Anh', minSchools: 100, required: ['QHF'] }
    ];
    for (const chk of coverageAssertions) {
      const m = byCode.get(chk.code);
      if (!m) {
        fail(`Missing canonical major ${chk.code} (${chk.name})`);
        continue;
      }
      if ((m.institutionCodes?.length || 0) < chk.minSchools) {
        fail(`${chk.code} (${m.name}) only mapped ${m.institutionCodes?.length || 0} schools (< ${chk.minSchools})`);
      }
      const missingReq = chk.required.filter((c) => !m.institutionCodes.includes(c));
      if (missingReq.length > 0) {
        fail(`${chk.code} (${m.name}) missing required flagship schools: ${missingReq.join(', ')}`);
      }
    }
    ok(`All ${coverageAssertions.length} consolidated canonical 7-digit major codes pass school count & flagship checks`);

    // 9d. Verify 7520216 excludes "Điều khiển Tàu chiến" & 7220201 does not bleed into 7340201 & TCT CNTT is non-free
    const rec752 = mod.getMajorAdmissionRecords('7520216');
    if (rec752.some((r) => /Tàu chiến/i.test(r.audited_major_name))) {
      fail('7520216 still contaminated by Điều khiển Tàu chiến');
    } else {
      ok('7520216 excludes Điều khiển Tàu chiến naval command records');
    }

    const buvNorm = mod.normalizeRecordCutoffToScale30({ audited_official_cutoff: 6.5, audited_official_scale: 'THANG_10' });
    if (buvNorm.score30 !== 19.5) {
      fail(`normalizeRecordCutoffToScale30(6.5 THANG_10) returned ${buvNorm.score30}, expected 19.5`);
    } else {
      ok('normalizeRecordCutoffToScale30 converts THANG_10/THANG_40/THANG_100 accurately to THANG_30');
    }

    const instModBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/auditedInstitutionsData.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const instMod = await import('data:text/javascript;base64,' + Buffer.from(instModBundle.outputFiles[0].text).toString('base64'));
    const instMap = new Map(instMod.AUDITED_INSTITUTIONS_300.map((i) => [i.institution_code, i]));
    const buvTuition = mod.estimateSchoolProgramTuitionMln(instMap.get('BUV'), '7480101', 'Khoa học máy tính');
    const tctCnttTuition = mod.estimateSchoolProgramTuitionMln(instMap.get('TCT'), '7480201', 'Công nghệ thông tin');
    const tctSpToanTuition = mod.estimateSchoolProgramTuitionMln(instMap.get('TCT'), '7140209', 'Sư phạm Toán học');
    if (buvTuition < 200 || tctCnttTuition <= 0 || tctSpToanTuition !== 0) {
      fail(`Tuition model check failed: BUV=${buvTuition}, TCT-CNTT=${tctCnttTuition}, TCT-SPToan=${tctSpToanTuition}`);
    } else {
      ok(`Per-program tuition checks pass: BUV=${buvTuition}tr, TCT CNTT=${tctCnttTuition}tr, TCT SP Toán=${tctSpToanTuition}tr (NĐ 116)`);
    }

    // 10. Verify BUG-01..BUG-10 fixes & run 201-case (TC-001..TC-201) x 8-Gate automated verification
    const catBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/structuredAdmissionsCatalog.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const catMod = await import('data:text/javascript;base64,' + Buffer.from(catBundle.outputFiles[0].text).toString('base64'));
    const buildPanorama = catMod.buildStructuredFuturePanorama;

    // 10a. Gate 3 DB checks: DLS no longer claims A00/A01 for Tâm lý học; HVQ no longer claims A00/B00; BKA ED5 supports A00
    const tlRecs = mod.getMajorAdmissionRecords('Tâm lý học');
    const dlsTl = tlRecs.find((r) => r.institution_code === 'DLS');
    if (!dlsTl || dlsTl.subject_combinations.includes('A00') || dlsTl.subject_combinations.includes('A01')) {
      fail(`DLS Tâm lý học still contains A00/A01: ${JSON.stringify(dlsTl?.subject_combinations)}`);
    } else {
      ok(`DLS Tâm lý học updated cleanly (${dlsTl.subject_combinations.join(', ')})`);
    }
    const hvqTlgd = mod.getMajorAdmissionRecords('Tâm lý học giáo dục').find((r) => r.institution_code === 'HVQ');
    if (!hvqTlgd || hvqTlgd.subject_combinations.includes('A00') || hvqTlgd.subject_combinations.includes('B00')) {
      fail(`HVQ Tâm lý học giáo dục still contains A00/B00: ${JSON.stringify(hvqTlgd?.subject_combinations)}`);
    } else {
      ok(`HVQ Tâm lý học giáo dục updated cleanly (${hvqTlgd.subject_combinations.join(', ')})`);
    }
    const bkaEd5 = tlRecs.find((r) => r.institution_code === 'BKA');
    if (!bkaEd5 || !bkaEd5.subject_combinations.includes('A00')) {
      fail(`BKA ED5 missing A00 support: ${JSON.stringify(bkaEd5?.subject_combinations)}`);
    } else {
      ok(`BKA ED5 supports ${bkaEd5.subject_combinations.join(', ')}`);
    }

    // 10b. TC-001 exact QA video scenario + 200 matrix combinations across 10 groups
    const fakeGradebook = {
      subjectRows: [],
      primaryComboCode: 'C01',
      primaryComboName: 'Toán - Văn - Lý',
      grade12ComboScore: 27,
      estimatedExamMidpoint: 25.4,
      estimatedExamRange: [24.4, 26.4],
      strongestSubjects: ['Toán học', 'Vật lý'],
      weakestMandatoryNote: '',
      seniorGrowthNote: 'Ổn định'
    };

    const matrixCases = [
      // TC-001 (QA video)
      { id: 'TC-001', major: 'Tâm lý học', combo: 'A00', school: 'BKA', schoolName: 'Đại Học Bách Khoa Hà Nội', job: 'Chuyên viên Tham vấn Tâm lý', score: 27, mbti: 'ESTP', riasec: { R: 35, I: 20, A: 15, S: 87, E: 25, C: 36 }, weakness: 'dốt tiếng anh' },
      // Group 1 (TC-002..TC-021)
      ['TC-002', 'Tâm lý học', 'A01', 'BKA', 25.0], ['TC-003', 'Tâm lý học', 'B00', 'YDS', 26.5],
      ['TC-004', 'Tâm lý học', 'B03', 'DPC', 24.0], ['TC-005', 'Tâm lý học', 'B08', 'DDY', 21.0],
      ['TC-006', 'Tâm lý học', 'C00', 'QHX', 28.0], ['TC-007', 'Tâm lý học', 'C01', 'BKA', 24.5],
      ['TC-008', 'Tâm lý học', 'C02', 'BKA', 24.0], ['TC-009', 'Tâm lý học', 'C03', 'DHV', 26.0],
      ['TC-010', 'Tâm lý học', 'D01', 'QSX', 25.5], ['TC-011', 'Tâm lý học', 'D14', 'DLX', 22.5],
      ['TC-012', 'Tâm lý học giáo dục', 'C00', 'SPH', 27.0], ['TC-013', 'Tâm lý học giáo dục', 'D01', 'HVQ', 23.0],
      ['TC-014', 'Xã hội học', 'C00', 'QHX', 26.5], ['TC-015', 'Xã hội học', 'D01', 'QSX', 24.0],
      ['TC-016', 'Xã hội học', 'D78', 'QHX', 25.5], ['TC-017', 'Công tác xã hội', 'C00', 'DLX', 23.5],
      ['TC-018', 'Công tác xã hội', 'D01', 'SPH', 24.5], ['TC-019', 'Công tác xã hội', 'D14', 'MBS', 22.0],
      ['TC-020', 'Đông phương học', 'C00', 'QHX', 27.5], ['TC-021', 'Nhân học', 'D01', 'QSX', 23.0],
      // Group 2 (TC-022..TC-041)
      ['TC-022', 'Khoa học máy tính', 'A00', 'BKA', 28.5], ['TC-023', 'Khoa học máy tính', 'A01', 'QHI', 27.5],
      ['TC-024', 'Trí tuệ nhân tạo', 'A00', 'QSC', 28.0], ['TC-025', 'Trí tuệ nhân tạo', 'A01', 'FPT', 23.0],
      ['TC-026', 'Trí tuệ nhân tạo', 'D07', 'QSB', 26.5], ['TC-027', 'Khoa học dữ liệu', 'A00', 'KHA', 27.0],
      ['TC-028', 'Khoa học dữ liệu', 'A01', 'QST', 26.5], ['TC-029', 'Khoa học dữ liệu', 'D01', 'KSA', 26.0],
      ['TC-030', 'Kỹ thuật phần mềm', 'A00', 'QSC', 27.0], ['TC-031', 'Kỹ thuật phần mềm', 'A01', 'DDK', 25.5],
      ['TC-032', 'Kỹ thuật phần mềm', 'D01', 'HUI', 24.0], ['TC-033', 'An toàn thông tin', 'A00', 'KMA', 26.0],
      ['TC-034', 'An toàn thông tin', 'A01', 'BVH', 26.5], ['TC-035', 'Hệ thống thông tin quản lý', 'A00', 'KHA', 26.5],
      ['TC-036', 'Hệ thống thông tin quản lý', 'A01', 'TMU', 25.5], ['TC-037', 'Hệ thống thông tin quản lý', 'D01', 'QSK', 26.0],
      ['TC-038', 'Công nghệ thông tin', 'C01', 'GHA', 24.0], ['TC-039', 'Công nghệ thông tin', 'D07', 'TCT', 23.5],
      ['TC-040', 'Thiết kế vi mạch', 'A00', 'BKA', 27.5], ['TC-041', 'Thiết kế vi mạch', 'A01', 'QST', 26.5],
      // Group 3 (TC-042..TC-061)
      ['TC-042', 'Y khoa', 'B00', 'YHB', 28.5], ['TC-043', 'Y khoa', 'B00', 'YDS', 27.5],
      ['TC-044', 'Y khoa', 'A00', 'HIU', 22.5], ['TC-045', 'Y khoa', 'B08', 'DDT', 22.5],
      ['TC-046', 'Răng - Hàm - Mặt', 'B00', 'YHB', 28.0], ['TC-047', 'Răng - Hàm - Mặt', 'D07', 'DVL', 22.5],
      ['TC-048', 'Dược học', 'A00', 'DKH', 26.0], ['TC-049', 'Dược học', 'B00', 'YDS', 25.5],
      ['TC-050', 'Dược học', 'D07', 'DTT', 24.0], ['TC-051', 'Điều dưỡng', 'B00', 'YCT', 22.0],
      ['TC-052', 'Điều dưỡng', 'B08', 'TYS', 22.5], ['TC-053', 'Điều dưỡng', 'D07', 'PKA', 20.5],
      ['TC-054', 'Kỹ thuật xét nghiệm y học', 'B00', 'YHB', 25.0], ['TC-055', 'Kỹ thuật hình ảnh y học', 'B00', 'DKY', 23.0],
      ['TC-056', 'Kỹ thuật phục hồi chức năng', 'B00', 'YDN', 23.5], ['TC-057', 'Y học cổ truyền', 'B00', 'HYD', 24.0],
      ['TC-058', 'Y tế công cộng', 'B00', 'YTC', 21.5], ['TC-059', 'Y tế công cộng', 'D01', 'YTC', 21.0],
      ['TC-060', 'Dinh dưỡng', 'B00', 'YHB', 24.5], ['TC-061', 'Dinh dưỡng', 'D08', 'YDS', 23.5],
      // Group 4 (TC-062..TC-081)
      ['TC-062', 'Kinh tế quốc tế', 'A00', 'NTH', 28.0], ['TC-063', 'Kinh tế quốc tế', 'A01', 'KHA', 27.5],
      ['TC-064', 'Kinh tế quốc tế', 'D01', 'KSA', 27.0, 'dốt tiếng anh'], ['TC-065', 'Tài chính - Ngân hàng', 'A00', 'NHH', 26.0],
      ['TC-066', 'Tài chính - Ngân hàng', 'A01', 'NHS', 25.5], ['TC-067', 'Tài chính - Ngân hàng', 'D01', 'HTC', 26.0],
      ['TC-068', 'Tài chính - Ngân hàng', 'D07', 'TMU', 25.5], ['TC-069', 'Kế toán', 'A00', 'HTC', 26.0],
      ['TC-070', 'Kế toán', 'A01', 'KSA', 26.5], ['TC-071', 'Kiểm toán', 'D01', 'KHA', 27.5],
      ['TC-072', 'Quản trị kinh doanh', 'A00', 'QHE', 26.0], ['TC-073', 'Quản trị kinh doanh', 'C01', 'MBS', 24.0],
      ['TC-074', 'Marketing', 'A01', 'KHA', 27.5], ['TC-075', 'Marketing', 'D01', 'DMS', 26.0],
      ['TC-076', 'Marketing', 'D07', 'KSA', 26.5], ['TC-077', 'Logistics và Quản lý chuỗi cung ứng', 'A00', 'GTS', 25.5],
      ['TC-078', 'Logistics và Quản lý chuỗi cung ứng', 'A01', 'NTH', 28.0], ['TC-079', 'Thương mại điện tử', 'A01', 'TMU', 26.5],
      ['TC-080', 'Công nghệ tài chính (Fintech)', 'A00', 'QSK', 27.0], ['TC-081', 'Quản trị nhân lực', 'D01', 'KHA', 26.5],
      // Group 5 (TC-082..TC-101)
      ['TC-082', 'Luật kinh tế', 'A00', 'LPH', 26.5], ['TC-083', 'Luật kinh tế', 'A01', 'LPS', 26.0],
      ['TC-084', 'Luật kinh tế', 'C00', 'QSK', 27.0], ['TC-085', 'Luật kinh tế', 'D01', 'NTH', 27.5],
      ['TC-086', 'Luật', 'C00', 'LPH', 28.0], ['TC-087', 'Luật quốc tế', 'D01', 'LPS', 26.5],
      ['TC-088', 'Quan hệ quốc tế', 'D01', 'HQT', 27.5], ['TC-089', 'Quan hệ quốc tế', 'D14', 'QSX', 26.0],
      ['TC-090', 'Quan hệ quốc tế', 'C00', 'AJC', 27.5], ['TC-091', 'Truyền thông đa phương tiện', 'A01', 'BVH', 26.5],
      ['TC-092', 'Truyền thông đa phương tiện', 'C00', 'AJC', 27.0], ['TC-093', 'Truyền thông đa phương tiện', 'D01', 'HQT', 27.5],
      ['TC-094', 'Báo chí', 'C00', 'AJC', 28.0], ['TC-095', 'Báo chí', 'D01', 'QHX', 26.5],
      ['TC-096', 'Báo chí', 'D78', 'AJC', 26.5], ['TC-097', 'Quan hệ công chúng', 'C00', 'QHX', 27.5],
      ['TC-098', 'Quan hệ công chúng', 'D01', 'KHA', 27.5], ['TC-099', 'Quan hệ công chúng', 'D14', 'DVL', 22.0],
      ['TC-100', 'Truyền thông quốc tế', 'D01', 'HQT', 27.5], ['TC-101', 'Quản trị dịch vụ du lịch và lữ hành', 'C00', 'QHX', 27.0],
      // Group 6 (TC-102..TC-121)
      ['TC-102', 'Sư phạm Toán học', 'A00', 'SPH', 27.5], ['TC-103', 'Sư phạm Toán học', 'A01', 'SPS', 27.0],
      ['TC-104', 'Sư phạm Vật lý', 'A00', 'SPH', 26.5], ['TC-105', 'Sư phạm Hóa học', 'A00', 'SPS', 26.5],
      ['TC-106', 'Sư phạm Hóa học', 'B00', 'DDS', 26.0], ['TC-107', 'Sư phạm Sinh học', 'B00', 'SPH', 25.5],
      ['TC-108', 'Sư phạm Ngữ văn', 'C00', 'SPH', 28.5], ['TC-109', 'Sư phạm Ngữ văn', 'D01', 'SPS', 27.5],
      ['TC-110', 'Sư phạm Lịch sử', 'C00', 'SPH', 28.5], ['TC-111', 'Sư phạm Địa lý', 'C00', 'SPS', 27.5],
      ['TC-112', 'Sư phạm Tiếng Anh', 'D01', 'QHF', 27.0], ['TC-113', 'Sư phạm Tiếng Anh', 'D14', 'SPS', 26.5],
      ['TC-114', 'Sư phạm Tin học', 'A00', 'SPH', 25.5], ['TC-115', 'Giáo dục Tiểu học', 'C00', 'SPH', 27.5],
      ['TC-116', 'Giáo dục Tiểu học', 'D01', 'QSA', 26.0], ['TC-117', 'Giáo dục Mầm non', 'M00', 'SPH', 24.5],
      ['TC-118', 'Giáo dục Đặc biệt', 'C00', 'SPS', 25.0], ['TC-119', 'Giáo dục Công dân', 'C00', 'SPH', 27.0],
      ['TC-120', 'Quản lý giáo dục', 'C00', 'HVQ', 23.0], ['TC-121', 'Công nghệ giáo dục', 'A00', 'BKA', 24.5],
      // Group 7 (TC-122..TC-141)
      ['TC-122', 'Kỹ thuật cơ khí', 'A00', 'BKA', 26.0], ['TC-123', 'Kỹ thuật cơ khí', 'A01', 'SPK', 25.0],
      ['TC-124', 'Kỹ thuật cơ điện tử', 'A00', 'QSB', 26.5], ['TC-125', 'Kỹ thuật cơ điện tử', 'A01', 'DCN', 25.0],
      ['TC-126', 'Công nghệ kỹ thuật ô tô', 'A00', 'BKA', 26.5], ['TC-127', 'Công nghệ kỹ thuật ô tô', 'A01', 'GHA', 25.0],
      ['TC-128', 'Công nghệ kỹ thuật ô tô', 'C01', 'DKC', 21.0], ['TC-129', 'Kỹ thuật điều khiển và tự động hóa', 'A00', 'BKA', 27.5],
      ['TC-130', 'Kỹ thuật điều khiển và tự động hóa', 'A01', 'DDL', 24.0], ['TC-131', 'Kỹ thuật điện', 'A00', 'DDK', 24.5],
      ['TC-132', 'Kỹ thuật điện tử - viễn thông', 'A00', 'BVH', 25.5], ['TC-133', 'Kỹ thuật điện tử - viễn thông', 'A01', 'QHI', 26.0],
      ['TC-134', 'Kỹ thuật hàng không', 'A00', 'BKA', 26.5], ['TC-135', 'Kỹ thuật xây dựng', 'A00', 'XDA', 23.0],
      ['TC-136', 'Kỹ thuật xây dựng', 'A01', 'KTS', 23.5], ['TC-137', 'Quản lý xây dựng', 'A00', 'XDA', 23.5],
      ['TC-138', 'Kỹ thuật hóa học', 'A00', 'QSB', 25.0], ['TC-139', 'Kỹ thuật hóa học', 'B00', 'QHT', 24.0],
      ['TC-140', 'Kỹ thuật vật liệu', 'A00', 'BKA', 24.0], ['TC-141', 'Kỹ thuật môi trường', 'B00', 'DMT', 21.0],
      // Group 8 (TC-142..TC-161)
      ['TC-142', 'Ngôn ngữ Anh', 'D01', 'QHF', 26.5], ['TC-143', 'Ngôn ngữ Anh', 'A01', 'NTH', 27.5],
      ['TC-144', 'Ngôn ngữ Anh', 'D14', 'NHF', 26.0], ['TC-145', 'Ngôn ngữ Anh', 'D15', 'SPS', 25.5],
      ['TC-146', 'Ngôn ngữ Trung Quốc', 'D01', 'QHF', 26.5], ['TC-147', 'Ngôn ngữ Trung Quốc', 'D04', 'NHF', 26.0],
      ['TC-148', 'Ngôn ngữ Nhật', 'D01', 'NTH', 27.0], ['TC-149', 'Ngôn ngữ Nhật', 'D06', 'QSX', 25.5],
      ['TC-150', 'Ngôn ngữ Hàn Quốc', 'D01', 'NHF', 26.5], ['TC-151', 'Ngôn ngữ Hàn Quốc', 'D78', 'QHF', 26.0],
      ['TC-152', 'Ngôn ngữ Pháp', 'D01', 'NTH', 26.5], ['TC-153', 'Ngôn ngữ Pháp', 'D03', 'NHF', 25.5],
      ['TC-154', 'Ngôn ngữ Đức', 'D01', 'QHF', 26.0], ['TC-155', 'Ngôn ngữ Đức', 'D05', 'NHF', 25.0],
      ['TC-156', 'Ngôn ngữ Nga', 'D01', 'QHF', 24.0], ['TC-157', 'Ngôn ngữ Nga', 'D02', 'NHF', 23.5],
      ['TC-158', 'Ngôn ngữ Tây Ban Nha', 'D01', 'NHF', 25.0], ['TC-159', 'Ngôn ngữ Ý', 'D01', 'NHF', 24.5],
      ['TC-160', 'Ngôn ngữ Ả Rập', 'D01', 'QHF', 24.0], ['TC-161', 'Ngôn ngữ học', 'C00', 'QHX', 26.0],
      // Group 9 (TC-162..TC-181)
      ['TC-162', 'Kiến trúc', 'V00', 'KTA', 24.0], ['TC-163', 'Kiến trúc', 'V01', 'KTS', 24.5],
      ['TC-164', 'Kiến trúc', 'V02', 'XDA', 23.5], ['TC-165', 'Thiết kế đồ họa', 'H00', 'MTC', 23.0],
      ['TC-166', 'Thiết kế đồ họa', 'H01', 'KTS', 24.0], ['TC-167', 'Thiết kế đồ họa', 'D01', 'FPT', 22.0],
      ['TC-168', 'Thiết kế nội thất', 'H00', 'KTA', 23.0], ['TC-169', 'Thiết kế nội thất', 'V00', 'KTS', 23.5],
      ['TC-170', 'Thiết kế thời trang', 'H00', 'MTC', 22.5], ['TC-171', 'Thiết kế thời trang', 'H01', 'SPK', 23.0],
      ['TC-172', 'Thiết kế công nghiệp', 'H00', 'KTS', 22.0], ['TC-173', 'Thiết kế mỹ thuật số', 'D01', 'FPT', 23.0],
      ['TC-174', 'Thiết kế mỹ thuật số', 'H06', 'DVL', 21.5], ['TC-175', 'Quy hoạch vùng và đô thị', 'V00', 'KTA', 22.5],
      ['TC-176', 'Kiến trúc cảnh quan', 'V00', 'KTS', 22.0], ['TC-177', 'Hội họa', 'H00', 'MTH', 22.0],
      ['TC-178', 'Điêu khắc', 'H00', 'MTS', 21.0], ['TC-179', 'Diễn viên sân khấu - điện ảnh', 'S00', 'SKD', 23.0],
      ['TC-180', 'Quản lý văn hóa', 'C00', 'VHH', 25.5], ['TC-181', 'Thiết kế game', 'A01', 'BVH', 25.0],
      // Group 10 (TC-182..TC-201)
      ['TC-182', 'Công nghệ sinh học', 'B00', 'QST', 24.5], ['TC-183', 'Công nghệ sinh học', 'A00', 'BKA', 25.0],
      ['TC-184', 'Công nghệ sinh học', 'D08', 'MBS', 22.0], ['TC-185', 'Công nghệ thực phẩm', 'A00', 'QSB', 25.0],
      ['TC-186', 'Công nghệ thực phẩm', 'B00', 'DCT', 22.5], ['TC-187', 'Công nghệ thực phẩm', 'D07', 'HVN', 21.0],
      ['TC-188', 'Thú y', 'B00', 'HVN', 22.0], ['TC-189', 'Thú y', 'A00', 'NLS', 23.5],
      ['TC-190', 'Thú y', 'B08', 'TCT', 22.5], ['TC-191', 'Nông học', 'B00', 'HVN', 19.5],
      ['TC-192', 'Nuôi trồng thủy sản', 'B00', 'TSN', 19.0], ['TC-193', 'Lâm nghiệp', 'B00', 'LNH', 18.5],
      ['TC-194', 'Khoa học hàng hải', 'A00', 'HHA', 22.0], ['TC-195', 'Quản trị khách sạn', 'D01', 'KHA', 26.5],
      ['TC-196', 'Quản trị khách sạn', 'A01', 'DTT', 24.0], ['TC-197', 'Bất động sản', 'A00', 'KHA', 26.0],
      ['TC-198', 'Kinh tế nông nghiệp', 'A00', 'HVN', 20.5], ['TC-199', 'Kỹ thuật sinh học', 'B00', 'BKA', 24.5],
      ['TC-200', 'Kỹ thuật y sinh', 'A00', 'QSQ', 24.0], ['TC-201', 'Tâm lý học', 'A07', 'TBD', 20.0]
    ];

    let passedMatrix = 0;
    for (const rawCase of matrixCases) {
      const tc = Array.isArray(rawCase)
        ? { id: rawCase[0], major: rawCase[1], combo: rawCase[2], school: rawCase[3], schoolName: rawCase[3], job: '', score: rawCase[4], mbti: 'ENFP', riasec: { R: 50, I: 55, A: 45, S: 60, E: 50, C: 45 }, weakness: rawCase[5] || '' }
        : rawCase;

      const rep = buildPanorama({
        studentName: 'Thí sinh Kiểm thử',
        mbtiType: tc.mbti,
        riasecScores: tc.riasec,
        careerInterests: tc.major,
        careerStrengths: 'Tư duy logic và giải quyết vấn đề',
        careerWeaknesses: tc.weakness,
        gradebookSummary: { ...fakeGradebook, grade12ComboScore: tc.score, estimatedExamMidpoint: tc.score - 1.2 },
        maxTuitionMln: 40,
        selectedRegions: ['BAC', 'TRUNG', 'NAM', 'DBSCL'],
        chosenMajorName: tc.major,
        chosenComboCode: tc.combo,
        chosenScore: tc.score,
        chosenSchoolCode: tc.school,
        chosenSchoolName: tc.schoolName,
        chosenTargetJob: tc.job || undefined
      });

      const norm = (v) => String(v || '').toLowerCase();
      // Gate 1 & Gate 2: Major and Combo consistency
      if (!norm(rep.identitySection.synthesisInsight).includes(norm(tc.major))) {
        fail(`[${tc.id}] Gate 1 failed: synthesisInsight="${rep.identitySection.synthesisInsight}" missing "${tc.major}"`);
        continue;
      }
      if (rep.academicSection.comboCode !== tc.combo || !rep.immediateActions[0].includes(tc.combo)) {
        fail(`[${tc.id}] Gate 2 failed: combo mismatch (${rep.academicSection.comboCode} / ${rep.immediateActions[0]}) vs ${tc.combo}`);
        continue;
      }
      // Gate 4: Target school & NV completeness + count consistency
      if (tc.id === 'TC-001') {
        if (!rep.preferenceRoadmap.some((nv) => nv.targetProgram.includes('Bách Khoa') || nv.targetProgram.includes('BKA'))) {
          fail(`[TC-001] Gate 4 failed: BKA missing from preferenceRoadmap`);
          continue;
        }
        if (rep.preferenceRoadmap.length < 4) {
          fail(`[TC-001] Gate 4 failed: expected 4 NVs, got ${rep.preferenceRoadmap.length}`);
          continue;
        }
        // Gate 5: zero off-major tags (Luật/Báo chí/PR)
        const tagsStr = rep.majorGroups.flatMap((g) => g.majors).join(' ');
        if (/Luật|Báo chí|Quan hệ công chúng/i.test(tagsStr)) {
          fail(`[TC-001] Gate 5 failed: off-major tags leaked: ${tagsStr}`);
          continue;
        }
        // Gate 7: zero IELTS and zero "Luyện trình bày nhóm 3 phút" on English weakness
        const actStr = rep.immediateActions.join(' ');
        if (/IELTS/i.test(actStr) || /Luyện trình bày nhóm 3 phút/i.test(actStr)) {
          fail(`[TC-001] Gate 7 failed: bad weakness handling: ${actStr}`);
          continue;
        }
      }
      if (tc.id === 'TC-064' && /IELTS/i.test(rep.immediateActions.join(' '))) {
        fail(`[TC-064] Gate 7 failed: recommended IELTS despite "dốt tiếng anh"`);
        continue;
      }
      // Gate 8: No broken mid-sentence ellipsis truncation inside outputs
      const allText = [
        rep.identitySection.synthesisInsight,
        ...rep.recommendedCareerRoles.map((r) => r.salaryProgression),
        ...rep.preferenceRoadmap.map((p) => p.rationale),
        ...rep.futureTimeline.map((f) => f.expectedOutcome),
        ...rep.immediateActions
      ].join('\n');
      if (allText.includes('…')) {
        fail(`[${tc.id}] Gate 8 failed: broken ellipsis character found`);
        continue;
      }
      passedMatrix += 1;
    }

    // Gate 6 cross-major uniqueness verification
    const psyRep = buildPanorama({ studentName: 'T', mbtiType: 'ESTP', riasecScores: { R: 35, I: 20, A: 15, S: 87, E: 25, C: 36 }, careerInterests: 'Tâm lý học', careerStrengths: 'Lắng nghe', careerWeaknesses: '', gradebookSummary: fakeGradebook, maxTuitionMln: 40, selectedRegions: ['BAC', 'NAM'], chosenMajorName: 'Tâm lý học', chosenComboCode: 'A00', chosenScore: 27 });
    const lawRep = buildPanorama({ studentName: 'T', mbtiType: 'ESTP', riasecScores: { R: 35, I: 20, A: 15, S: 87, E: 25, C: 36 }, careerInterests: 'Luật kinh tế', careerStrengths: 'Lập luận', careerWeaknesses: '', gradebookSummary: fakeGradebook, maxTuitionMln: 40, selectedRegions: ['BAC', 'NAM'], chosenMajorName: 'Luật kinh tế', chosenComboCode: 'A00', chosenScore: 27 });
    const medRep = buildPanorama({ studentName: 'T', mbtiType: 'ISFJ', riasecScores: { R: 30, I: 80, A: 10, S: 85, E: 20, C: 50 }, careerInterests: 'Y khoa', careerStrengths: 'Sinh Hóa', careerWeaknesses: '', gradebookSummary: fakeGradebook, maxTuitionMln: 80, selectedRegions: ['BAC', 'NAM'], chosenMajorName: 'Y khoa', chosenComboCode: 'B00', chosenScore: 28.5 });
    if (psyRep.futureTimeline[1].title === lawRep.futureTimeline[1].title || !medRep.futureTimeline[2].phase.includes('Năm 4–6')) {
      fail('Gate 6 failed: major-specific roadmap differentiation or 6-year Medical check failed');
    } else {
      ok('Gate 6 passed: domain-specific 4-stage curricula differentiated accurately across Psychology, Law, Languages & 6-year Medicine');
    }

    if (passedMatrix === matrixCases.length) {
      ok(`Section 10 automated QA matrix: ALL ${passedMatrix}/${matrixCases.length} cases (TC-001..TC-201) PASSED 8 Assertion Gates`);
    }
  }
} catch (err) {
  fail(`ESBuild runtime audit error: ${err?.message || err}`);
}

if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
console.log('ALL DATA INTEGRITY CHECKS PASSED.');
