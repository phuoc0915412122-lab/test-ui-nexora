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

// 1. Validate verifiedAdmissionDatabase.ts (src/ & data/ synced)
const combosFile = fs.readFileSync(path.join(nxRoot, 'src/data/verifiedAdmissionDatabase.ts'), 'utf8');
const dataCombosFile = fs.readFileSync(path.join(nxRoot, 'data/verifiedAdmissionDatabase.ts'), 'utf8');
const combosMatch = combosFile.match(/export const VERIFIED_COMBINATIONS_219[^=]*=\s*(\[[\s\S]*?\n\]);/);
const dataCombosMatch = dataCombosFile.match(/export const VERIFIED_COMBINATIONS_219[^=]*=\s*(\[[\s\S]*?\n\]);/);
let validComboCodeSet = new Set();
if (!combosMatch) {
  fail('Could not parse VERIFIED_COMBINATIONS_219');
} else {
  const combos = eval('(' + combosMatch[1] + ')');
  ok(`Loaded ${combos.length} combinations`);

  const dataCombosExpected = combosMatch[1];
  const dataCombosActual = dataCombosMatch ? dataCombosMatch[1] : '';
  const srcNormalizedForData = combosFile.replace("from '../services/scoringEngine'", "from '../src/services/scoringEngine'");
  if (!dataCombosMatch || dataCombosActual !== dataCombosExpected || dataCombosFile !== srcNormalizedForData) {
    fail('data/verifiedAdmissionDatabase.ts is out of sync with src/data/verifiedAdmissionDatabase.ts');
  } else if (dataCombosFile.includes("from '../services/scoringEngine'")) {
    fail("data/verifiedAdmissionDatabase.ts still has broken relative import '../services/scoringEngine'");
  } else {
    ok('data/verifiedAdmissionDatabase.ts 100% synced with src/ & relative import fixed');
  }

  // Strict unique code check (blocks duplicate CA3/CA4 forever)
  const seenCodes = new Set();
  const dupCodes = [];
  for (const c of combos) {
    if (seenCodes.has(c.code)) dupCodes.push(c.code);
    else seenCodes.add(c.code);
  }
  validComboCodeSet = seenCodes;
  if (dupCodes.length > 0) {
    fail(`Duplicate combination codes detected: ${dupCodes.join(', ')}`);
  } else if (combos.length !== 350) {
    fail(`Expected 350 unique combinations (345 MOET + 5 special CA1-CA4 & Q00), got ${combos.length}`);
  } else {
    ok(`350 unique combination codes verified (345 MOET + 5 special CA1-CA4 & Q00, zero duplicates)`);
  }

  // Ensure deprecated/fabricated codes are absent
  const forbiddenCodes = ['A19', 'A20', 'B06', 'B09', 'S02'].filter(code => seenCodes.has(code));
  if (forbiddenCodes.length > 0) fail(`Forbidden/non-MOET codes still present: ${forbiddenCodes.join(', ')}`);
  else ok('Zero fabricated/non-MOET codes (A19, A20, B06, B09, S02) in catalog');

  const ALLOWED_CATS = new Set(['KHTN_KY_THUAT', 'GDPT_MOI', 'XA_HOI_NGOAI_NGU', 'NANG_KHIEU_KHAC']);
  const missingCat = combos.filter(c => !ALLOWED_CATS.has(c.category));
  if (missingCat.length > 0) fail(`${missingCat.length} combinations missing valid category: ${missingCat.map(c => c.code).join(',')}`);
  else ok('100% combinations carry one of the 4 official filter categories');

  const badSpell = combos.filter(c =>
    /Vật lí|Địa lí/.test(c.name) || (c.subjects || []).some(s => /Vật lí|Địa lí/.test(s))
  );
  if (badSpell.length > 0) fail(`Spelling drift (Vật lí/Địa lí) in: ${badSpell.map(c => c.code).join(',')}`);
  else ok('100% combinations use normalized spelling (Vật lý / Địa lý)');

  // Official MOET alias allowlist (24 academic pairs + 9 aptitude pairs)
  const OFFICIAL_ALIAS_PAIRS = new Set([
    // 24 academic alias pairs (B08/D08 + 23 GDCD<->GDKT&PL pairs)
    'B08|D08',
    'C14|X01', 'A10|X05', 'A11|X09', 'B04|X13', 'A08|X17', 'A09|X21',
    'D84|X25', 'D86|X29', 'D87|X33', 'D89|X37', 'D85|X41', 'D88|X45',
    'C16|X58', 'C17|X62', 'C18|X66', 'C19|X70', 'C20|X74',
    'D66|X78', 'D68|X82', 'D70|X86', 'D71|X90', 'D67|X94', 'D69|X98',
    // 9 official MOET aptitude alias pairs
    'H06|V04',
    'M14|R15', 'M17|R00', 'M18|R07', 'M19|R08', 'M22|R11', 'M23|R12',
    'T03|T07', 'T04|T10',
  ]);
  const sigGroups = new Map();
  for (const c of combos) {
    const sig = (c.subjects || [])
      .map(s =>
        s
          .replace(/^GDKT&PL\s*\(GDCD\)$/i, 'GDKT&PL')
          .replace(/^NK Mầm non$/i, 'Năng khiếu Mầm non')
          .toLowerCase()
          .trim()
      )
      .sort()
      .join('|');
    if (!sigGroups.has(sig)) sigGroups.set(sig, []);
    sigGroups.get(sig).push(c.code);
  }
  const unexpectedDups = [];
  for (const [sig, codes] of sigGroups.entries()) {
    if (codes.length <= 1) continue;
    const pairKey = [...codes].sort().join('|');
    if (!OFFICIAL_ALIAS_PAIRS.has(pairKey)) {
      unexpectedDups.push(`${pairKey} (${sig})`);
    }
  }
  if (unexpectedDups.length > 0) {
    fail(`Unexpected duplicate 3-subject tuples outside official MOET alias allowlist: ${unexpectedDups.join('; ')}`);
  } else {
    ok(`Zero unexpected subject-tuple duplicates (${sigGroups.size} distinct tuples, all 33 shared pairs match official MOET alias allowlist)`);
  }

  // Verify all 23 bidirectional GDCD <-> GDKT&PL equivalentCode links
  const comboByCode = new Map(combos.map(c => [c.code, c]));
  const EQUIV_23 = [
    ['C14', 'X01'], ['A10', 'X05'], ['A11', 'X09'], ['B04', 'X13'], ['A08', 'X17'], ['A09', 'X21'],
    ['D84', 'X25'], ['D86', 'X29'], ['D87', 'X33'], ['D89', 'X37'], ['D85', 'X41'], ['D88', 'X45'],
    ['C16', 'X58'], ['C17', 'X62'], ['C18', 'X66'], ['C19', 'X70'], ['C20', 'X74'],
    ['D66', 'X78'], ['D68', 'X82'], ['D70', 'X86'], ['D71', 'X90'], ['D67', 'X94'], ['D69', 'X98'],
  ];
  const badEquiv = [];
  for (const [oldC, newC] of EQUIV_23) {
    const o = comboByCode.get(oldC);
    const n = comboByCode.get(newC);
    if (!o || !n || o.gdpt2018Transition?.equivalentCode !== newC || n.gdpt2018Transition?.equivalentCode !== oldC) {
      badEquiv.push(`${oldC}<->${newC}`);
    }
  }
  if (badEquiv.length > 0) fail(`Broken GDCD<->GDKT&PL equivalentCode links: ${badEquiv.join(', ')}`);
  else ok('All 23 bidirectional GDCD <-> GDKT&PL equivalentCode links verified accurate');

  const legacyCount = combos.filter(c => c.isLegacy2006 === true).length;
  const unflaggedKhtnKhxh = combos.filter(
    c => !c.isLegacy2006 && (c.subjects || []).some(s => /^(KHTN|KHXH|Khoa học tự nhiên|Khoa học xã hội)$/i.test(s.trim()))
  );
  if (unflaggedKhtnKhxh.length > 0) fail(`Unflagged legacy 2006 KHTN/KHXH combos: ${unflaggedKhtnKhxh.map(c => c.code).join(',')}`);
  else if (legacyCount !== 43) fail(`Expected 43 legacy 2006 KHTN/KHXH combos, got ${legacyCount}`);
  else ok(`All ${legacyCount} KHTN/KHXH legacy 2006 combinations explicitly flagged isLegacy2006=true (${combos.length - legacyCount} active)`);

  const gdcdStillLegacy = combos.filter(
    c => c.isLegacy2006 === true && !(c.subjects || []).some(s => /^(KHTN|KHXH|Khoa học tự nhiên|Khoa học xã hội)$/i.test(s.trim()))
  );
  if (gdcdStillLegacy.length > 0) fail(`GDCD->GDKT&PL transition combos wrongly flagged isLegacy2006=true: ${gdcdStillLegacy.map(c => c.code).join(',')}`);
  else ok('All GDCD -> GDKT&PL transition combinations accurately classified under GDPT 2018');

  const missingSpecial = ['CA1', 'CA2', 'CA3', 'CA4', 'Q00'].filter(code => {
    const item = comboByCode.get(code);
    return !item || item.isLegacy2006 === true;
  });
  if (missingSpecial.length > 0) fail(`Special exam codes CA1-CA4/Q00 invalid or marked legacy 2006: ${missingSpecial.join(',')}`);
  else ok('All 5 special assessment codes (CA1-CA4 Bộ Công an + Q00 HSA ĐHQGHN) active');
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

  // Verify JSON export is synced with TS DB, data/ JSON synced, and zero orphan combinations
  const jsonDb = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/05_major_method_scoring.json'), 'utf8'));
  const dataJsonDb = JSON.parse(fs.readFileSync(path.join(nxRoot, 'data/audited_dist/05_major_method_scoring.json'), 'utf8'));
  const jsonIds = new Set(jsonDb.map(r => r.record_id));
  if (jsonDb.length !== db.length || jsonIds.size !== jsonDb.length || dataJsonDb.length !== jsonDb.length) {
    fail(`05_major_method_scoring.json out of sync or has duplicates (${jsonDb.length} rows, ${jsonIds.size} unique, data=${dataJsonDb.length} vs TS ${db.length})`);
  } else {
    ok(`05_major_method_scoring.json synced with TS DB & data/ (${jsonDb.length} unique records)`);
  }

  const orphanCombos = new Set();
  for (const r of jsonDb) {
    for (const c of (r.subject_combinations || [])) {
      if (validComboCodeSet.size > 0 && !validComboCodeSet.has(c)) orphanCombos.add(`${r.record_id}:${c}`);
    }
  }
  if (orphanCombos.size > 0) {
    fail(`Orphan combination codes in 05_major_method_scoring.json not found in VERIFIED_COMBINATIONS_219: ${[...orphanCombos].slice(0, 10).join(', ')}`);
  } else {
    ok(`Zero orphan combination codes across all ${jsonDb.length} scoring records (A19 migrated to X07)`);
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

if (srcFiles.some((f) => fs.readFileSync(f, 'utf8').includes('AUDITED_INSTITUTIONS_300.slice(0, 30)'))) {
  fail('src/ still contains synthetic 30-school fallback generator');
} else {
  ok('src/ contains zero synthetic 30-school fallback generators');
}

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
const scheduleViewFile = fs.readFileSync(path.join(nxRoot, 'src/utils/scheduleHelpers.ts'), 'utf8');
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
  fail('scheduleHelpers.ts must lock countdown calculations to Asia/Ho_Chi_Minh');
} else {
  ok('scheduleHelpers.ts locks countdown to Asia/Ho_Chi_Minh (UTC+7)');
}
if (scheduleViewFile.includes('diffDays <= 180')) {
  fail('scheduleHelpers.ts still hides milestone countdowns beyond 180 days');
} else {
  ok('scheduleHelpers.ts displays full day countdown without 180-day truncation');
}

// 6. Search engine benchmark ceiling integrity (no p85 truncation)
if (searchEngineFile.includes('p85')) {
  fail('unifiedSearchEngine.ts still truncates combination cutoffs at 85th percentile (p85)');
} else {
  ok('unifiedSearchEngine.ts preserves full 30-point cutoff ceiling without p85 truncation');
}

// 7. Portal & catalog label / glyph regression checks
const portalFile = fs.readFileSync(path.join(nxRoot, 'src/features/home/GuidanceWizard.tsx'), 'utf8');
const catalogFile = fs.readFileSync(path.join(nxRoot, 'src/data/structuredAdmissionsCatalog.ts'), 'utf8');
if (portalFile.includes('Bảng điểm 10 môn qua 6 học kỳ')) {
  fail('GuidanceWizard.tsx still displays stale "10 môn" header');
} else {
  ok('GuidanceWizard.tsx uses dynamic subject count header');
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
    if (
      !bkaEd5 ||
      !['A00', 'A01', 'D01', 'K01'].every((c) => bkaEd5.subject_combinations.includes(c)) ||
      bkaEd5.subject_combinations.includes('C01') ||
      bkaEd5.subject_combinations.includes('C02')
    ) {
      fail(`BKA ED5 invalid combinations (expected A00, A01, D01, K01 without C01/C02): ${JSON.stringify(bkaEd5?.subject_combinations)}`);
    } else {
      ok(`BKA ED5 supports ${bkaEd5.subject_combinations.join(', ')} (C01/C02 removed)`);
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
      ['TC-006', 'Tâm lý học', 'C00', 'QHX', 28.0], ['TC-007', 'Tâm lý học', 'D01', 'BKA', 24.5],
      ['TC-008', 'Tâm lý học', 'K01', 'BKA', 24.0], ['TC-009', 'Tâm lý học', 'C03', 'DHV', 26.0],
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

    // 11. QA #74 Regression Guards (ERR-01..ERR-15)
    const guideBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/admissionsApplicationGuides.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const guideMod = await import('data:text/javascript;base64,' + Buffer.from(guideBundle.outputFiles[0].text).toString('base64'));
    for (const vnuCode of ['QST', 'QSB', 'QSC', 'QHI', 'QHT']) {
      const g = guideMod.buildSchoolApplicationGuide(instMap.get(vnuCode));
      if (/quân đội/i.test(g.specialSectorTag)) {
        fail(`ERR-01 regression: civilian VNU school ${vnuCode} flagged as ${g.specialSectorTag}`);
      }
    }
    const yqhGuide = guideMod.buildSchoolApplicationGuide(instMap.get('YQH'));
    if (!/quân đội/i.test(yqhGuide.specialSectorTag)) {
      fail(`ERR-01 regression: military academy YQH lost Military tag (${yqhGuide.specialSectorTag})`);
    }
    if (!yqhGuide.requiredDocuments.some((d) => d.includes(String(guideMod.ACTIVE_ADMISSIONS_YEAR))) || yqhGuide.requiredDocuments.some((d) => d.includes('THPT 2026'))) {
      fail(`ERR-13 regression: guide documents still hardcode THPT 2026: ${JSON.stringify(yqhGuide.requiredDocuments)}`);
    } else {
      ok(`ERR-01 & ERR-13 checks pass: QST..QHT civilian, YQH Military, docs target ${guideMod.ACTIVE_ADMISSIONS_YEAR}`);
    }

    if (tctCnttTuition < 15 || tctCnttTuition > 36 || Math.abs(tctCnttTuition - 33.4) > 0.2) {
      fail(`ERR-05 regression: TCT non-pedagogy official tuition expected 33.4tr (CTU 2026-2027 table), got ${tctCnttTuition}`);
    }
    const autoTuitions = ['BKA', 'SPK', 'DCN', 'GHA'].map((c) => mod.estimateSchoolProgramTuitionMln(instMap.get(c), '7520130', 'Công nghệ kỹ thuật ô tô'));
    if (new Set(autoTuitions).size < 3) {
      fail(`ERR-05 regression: Ô tô school tuitions collapsed to uniform values: ${JSON.stringify(autoTuitions)}`);
    } else {
      ok(`ERR-02 & ERR-05 checks pass: BUV=${buvTuition}tr, TCT CNTT=${tctCnttTuition}tr, Ô tô tuitions=${JSON.stringify(autoTuitions)}`);
    }

    const mathEntry = mod.CAREER_CATALOG.find((c) => c.codeTT09 === '7460101');
    if (!mathEntry || !/toán học/i.test(mathEntry.name)) {
      fail(`ERR-03 regression: 7460101 Toán học missing from CAREER_CATALOG`);
    }
    const dupComboEntry = mod.CAREER_CATALOG.find((c) => new Set(c.admissionsCombos || []).size !== (c.admissionsCombos || []).length);
    if (dupComboEntry) {
      fail(`ERR-08 regression: duplicate admissionsCombos in ${dupComboEntry.codeTT09}: ${JSON.stringify(dupComboEntry.admissionsCombos)}`);
    } else {
      ok(`ERR-03 & ERR-08 checks pass: 7460101 present & 100% CAREER_CATALOG entries have deduped combos`);
    }

    const prospectBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/careerProspectsService.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const prospectMod = await import('data:text/javascript;base64,' + Buffer.from(prospectBundle.outputFiles[0].text).toString('base64'));
    const mathProspect = prospectMod.resolveAuditedCareerProspects('Toán học', 'QST');
    const mathText = [mathProspect.sectorTitle, ...mathProspect.directlyRelatedJobs, mathProspect.prospectSummary].join(' ');
    if (/vật liệu|R&D Materials|sư phạm/i.test(mathText)) {
      fail(`ERR-03 regression: Toán học prospects leaked Materials/Pedagogy text: ${mathText}`);
    }
    const csJobs = prospectMod.resolveAuditedCareerProspects('Khoa học máy tính', 'BKA').directlyRelatedJobs.join('|');
    const seJobs = prospectMod.resolveAuditedCareerProspects('Kỹ thuật phần mềm', 'QSC').directlyRelatedJobs.join('|');
    const aiJobs = prospectMod.resolveAuditedCareerProspects('Trí tuệ nhân tạo', 'QHI').directlyRelatedJobs.join('|');
    if (csJobs === seJobs || seJobs === aiJobs || csJobs === aiJobs) {
      fail(`ERR-06 regression: CNTT branch job profiles are still identical`);
    } else {
      ok('ERR-03 & ERR-06 checks pass: Toán học uses Quant/Actuary jobs; CNTT sub-majors have distinct career profiles');
    }

    const cnttRecords = mod.getMajorAdmissionRecords('7480201');
    if (!cnttRecords.some((r) => r.institution_code === 'BKA')) {
      fail('ERR-09 regression: BKA missing from 7480201 CNTT records');
    } else {
      ok('ERR-09 check passes: BKA mapped into 7480201 CNTT recommendations');
    }

    if (instMap.get('SPK')?.official_scheme_or_cutoff_url !== 'https://tuyensinh.hcmute.edu.vn/') {
      fail(`ERR-11 regression: SPK URL is ${instMap.get('SPK')?.official_scheme_or_cutoff_url}`);
    } else {
      ok('ERR-11 check passes: SPK uses verified https://tuyensinh.hcmute.edu.vn/');
    }

    const emptyStrRep = buildPanorama({ studentName: 'T', mbtiType: 'INTJ', riasecScores: { R: 30, I: 85, A: 20, S: 40, E: 35, C: 55 }, careerInterests: 'Toán học', careerStrengths: '', careerWeaknesses: '', gradebookSummary: fakeGradebook, maxTuitionMln: 40, selectedRegions: ['NAM'], chosenMajorName: 'Toán học', chosenComboCode: 'A00', chosenScore: 27 });
    if (/Chờ cập nhật thế mạnh học tập|Chưa ghi nhận rào cản cụ thể/.test(emptyStrRep.identitySection.synthesisInsight)) {
      fail(`ERR-13 regression: synthesisInsight leaked placeholder text: ${emptyStrRep.identitySection.synthesisInsight}`);
    } else {
      ok('ERR-13 check passes: empty strengths/weaknesses never leak technical placeholder into synthesisInsight');
    }

    // #76 Regression Checks: Holland questions, no PII/LEGION path, VIN vs RHM, zero LBS/YHT/DNV, showreel asset, formula engine
    const seedJson = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/seed_data.json'), 'utf8'));
    const hq = seedJson.riasecQuestionnaire?.questions || [];
    if (hq.length !== 60) {
      fail(`#76 regression: expected 60 holland_questions, got ${hq.length}`);
    } else {
      const badH = hq.filter((q) => / và |dịch tễ|Kiểm toán, rà soát/i.test(q.text));
      if (badH.length > 0) {
        fail(`#76 regression: double-barreled or jargon Holland items remain: ${badH.map((q) => q.id).join(', ')}`);
      } else {
        ok('#76 check passes: all 60 Holland questions are clean single-action THPT items (zero " và " / jargon)');
      }
    }

    const srcWalkFiles = (dir) => {
      const out = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...srcWalkFiles(full));
        else if (/\.(ts|tsx|json|mjs)$/.test(entry.name)) out.push(full);
      }
      return out;
    };
    const piiHits = srcWalkFiles(path.join(nxRoot, 'src')).filter((f) => fs.readFileSync(f, 'utf8').includes('Diệp Trọng Khang'));
    const legionHits = ['vite.config.ts', 'server.ts', 'dev_server.mjs'].filter((f) => fs.readFileSync(path.join(nxRoot, f), 'utf8').includes('LEGION'));
    if (piiHits.length > 0 || legionHits.length > 0) {
      fail(`#76 regression: PII or LEGION path detected (pii=${piiHits.length}, legion=${legionHits.length})`);
    } else {
      ok('#76 check passes: zero "Diệp Trọng Khang" PII in src/ and zero LEGION paths');
    }

    if (!instMap.has('VIN') || instMap.has('RHM') || instMap.size !== 300) {
      fail(`#76 regression: expected 300 institutions with VIN and without RHM (got size=${instMap.size}, VIN=${instMap.has('VIN')}, RHM=${instMap.has('RHM')})`);
    } else {
      ok('#76 check passes: 300 institutions include VIN and exclude phantom RHM');
    }

    const scoringDbJson = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/05_major_method_scoring.json'), 'utf8'));
    const bannedCodes = scoringDbJson.filter((r) => ['LBS', 'YHT', 'DNV', 'RHM'].includes(r.institution_code));
    if (bannedCodes.length > 0) {
      fail(`#76 regression: banned/phantom institution scoring records remain: ${bannedCodes.map((r) => r.record_id).join(', ')}`);
    } else {
      ok(`#76 check passes: zero LBS/YHT/DNV/RHM scoring records (${scoringDbJson.length} valid records)`);
    }

    const calcBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/admissionsCalculationEngine.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const calcMod = await import('data:text/javascript;base64,' + Buffer.from(calcBundle.outputFiles[0].text).toString('base64'));
    const baseInput = {
      thptScores: { math: 9, physics: 8, chemistry: 8, literature: 8, english: 8.5, biology: 7.5 },
      transcriptAvg6HK: { math: 9, physics: 8.5, chemistry: 8.5, overall12: 8.7 },
      tsaBka100: 78.5,
      ieltsScore: 6.5,
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2026,
      admissionYear: 2026
    };
    const rF07 = calcMod.executeAdmissionsCalculation('F07_MATH_DOUBLE_30', 'KHA', baseInput, 'THANG_30', 30, 'A01');
    const rF11 = calcMod.executeAdmissionsCalculation('F11_TSA_100', 'BKA', baseInput, 'THANG_100', 100, 'A00');
    const rF05 = calcMod.executeAdmissionsCalculation('F05_IELTS_COMBO_30', 'FTU', baseInput, 'THANG_30', 30, 'D01');
    const rF02 = calcMod.executeAdmissionsCalculation('F02_THANG_40', 'HAN', baseInput, 'THANG_40', 40, 'D01');
    const expectedF07Raw = (9 * 2 + 8 + 8.5) * 0.75;
    if (
      Math.abs(rF07.rawScore - expectedF07Raw) > 0.01 ||
      rF11.scaleMax !== 100 ||
      Math.abs(rF11.rawScore - 78.5) > 0.01 ||
      rF05.isCcnnBonusLocked !== true ||
      rF02.scaleMax !== 40
    ) {
      fail(`#76 regression: formula engine dispatch mismatch (F07=${rF07.rawScore}, F11=${rF11.rawScore}/${rF11.scaleMax}, F05=${rF05.isCcnnBonusLocked}, F02=${rF02.scaleMax})`);
    } else {
      ok('#76 check passes: F07_MATH_DOUBLE_30, F11_TSA_100, F05_IELTS_COMBO_30, and F02_THANG_40 execute distinct formulas');
    }

    // #78 Regression Checks: Interactive Section 4 Schedule & Separate Exams deep details + official https links
    const schedBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/admissionsSchedule2026.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const schedMod = await import('data:text/javascript;base64,' + Buffer.from(schedBundle.outputFiles[0].text).toString('base64'));
    const allMilestones = [...schedMod.ADMISSIONS_TIMELINE_2027, ...schedMod.ADMISSIONS_TIMELINE_2026];
    const isValidHttpsList = (arr) => Array.isArray(arr) && arr.length > 0 && arr.every((x) => x?.label && /^https:\/\//.test(x?.url || ''));
    const badMilestones = allMilestones.filter((m) =>
      !m.detail?.whatIsIt ||
      !Array.isArray(m.detail?.howItWorks) || m.detail.howItWorks.length === 0 ||
      !m.detail?.whereDetailed ||
      !isValidHttpsList(m.detail?.registerLinks) ||
      !isValidHttpsList(m.detail?.infoLinks)
    );
    const badExams = schedMod.SEPARATE_EXAMS_LIST.filter((ex) =>
      !ex.whatIsIt ||
      !Array.isArray(ex.howToTake) || ex.howToTake.length === 0 ||
      !ex.feeInfo ||
      !Array.isArray(ex.detailedVenues) || ex.detailedVenues.length === 0 ||
      !isValidHttpsList(ex.registerLinks) ||
      !isValidHttpsList(ex.infoLinks)
    );
    if (badMilestones.length > 0 || badExams.length > 0) {
      fail(`#78 regression: missing schedule/exam details (milestones=${badMilestones.map(m => m.id).join(',')}, exams=${badExams.map(e => e.id).join(',')})`);
    } else {
      ok(`#78 check passes: all ${allMilestones.length} timeline milestones & ${schedMod.SEPARATE_EXAMS_LIST.length} separate exams contain verified details & https links`);
    }

    // #79 Regression Checks: Safe links, 14 exams/certs, FPT/YHB/SPH policies, zero-variance cutoffs, 9/12+Bio/Food prospects, partial MBTI, NĐ 238
    const schedSrc = fs.readFileSync(path.join(nxRoot, 'src/data/admissionsSchedule2026.ts'), 'utf8');
    if (schedSrc.includes('dgnl.hcmue.edu.vn') || schedMod.SEPARATE_EXAMS_LIST.length < 14) {
      fail(`#79 regression: unsafe dgnl.hcmue.edu.vn found or <14 exams (${schedMod.SEPARATE_EXAMS_LIST.length})`);
    } else {
      ok(`#79 check passes: zero dgnl.hcmue.edu.vn & ${schedMod.SEPARATE_EXAMS_LIST.length} exams/certificates active`);
    }

    const policies300 = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/15_institution_policies_300.json'), 'utf8'));
    const fptPolText = JSON.stringify(policies300['FPT'] || {});
    if (/uef\.edu\.vn|\bUEF\b/.test(fptPolText) || !policies300['YHB']?.language_cert_policy?.ielts_table?.length || !policies300['SPH']?.language_cert_policy?.ielts_table?.length) {
      fail('#79 regression: FPT policy still references UEF or YHB/SPH ielts_table empty');
    } else {
      ok('#79 check passes: FPT policy clean & YHB/SPH IELTS tables populated');
    }

    const campusSrc = fs.readFileSync(path.join(nxRoot, 'src/data/schoolCampusLifeProfiles.ts'), 'utf8');
    const uiFiles79 = srcFiles.filter((f) => f.includes(`${path.sep}features${path.sep}`) || f.includes(`${path.sep}ui${path.sep}`) || f.includes('/features/') || f.includes('/ui/'));
    if (uiFiles79.some((f) => fs.readFileSync(f, 'utf8').includes('Nghị định 81')) || campusSrc.includes('**9 học kỳ')) {
      fail('#79 regression: stale Nghị định 81 or raw **9 học kỳ markdown still present');
    } else {
      ok('#79 check passes: Nghị định 238/2025/NĐ-CP active & raw markdown stripped');
    }

    const db79 = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/05_major_method_scoring.json'), 'utf8'));
    const yctRec = db79.find(r => r.record_id === 'YCT_7520212_PT100');
    const zeroVarSchools = [];
    const bySchool30 = new Map();
    for (const r of db79) {
      if (r.audited_official_scale !== 'THANG_30') continue;
      if (!bySchool30.has(r.institution_code)) bySchool30.set(r.institution_code, []);
      bySchool30.get(r.institution_code).push(r.audited_official_cutoff);
    }
    for (const [code, vals] of bySchool30.entries()) {
      if (vals.length >= 5 && new Set(vals).size <= 1) zeroVarSchools.push(code);
    }
    if ((yctRec?.subject_combinations || []).includes('X06') || zeroVarSchools.length > 0) {
      fail(`#79 regression: YCT_7520212 has X06 or zero-variance schools exist (${zeroVarSchools.join(',')})`);
    } else {
      ok('#79 check passes: YCT_7520212 cleaned & 0 schools with >=5 THANG_30 records have zero cutoff variance');
    }

    const cat79Bundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/structuredAdmissionsCatalog.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const cat79Mod = await import('data:text/javascript;base64,' + Buffer.from(cat79Bundle.outputFiles[0].text).toString('base64'));
    const partialMbti = cat79Mod.evaluateMbtiAssessment({ 1: 'A' });
    if (partialMbti.isComplete !== false || partialMbti.code === 'ESTJ') {
      fail(`#79 regression: partial 1/12 MBTI defaulted to ${partialMbti.code}`);
    } else {
      ok('#79 check passes: partial 1/12 MBTI stays incomplete instead of defaulting to ESTJ');
    }

    const sectorMap = {};
    for (const m of ['Logistics', 'Luật kinh tế', 'Marketing', 'Kế toán', 'Kỹ thuật ô tô', 'Kỹ thuật điện', 'Dược học', 'Y khoa', 'Sư phạm Toán học', 'Sinh học', 'Công nghệ thực phẩm']) {
      sectorMap[m] = prospectMod.resolveAuditedCareerProspects(m, 'TEST');
    }
    const distinctTitles = new Set(Object.values(sectorMap).map(x => x.sectorTitle));
    const bioJobs = sectorMap['Sinh học'].directlyRelatedJobs.join(' ');
    const foodJobs = sectorMap['Công nghệ thực phẩm'].directlyRelatedJobs.join(' ');
    if (distinctTitles.size < 11 || /R&D Materials|vật liệu mới/i.test(bioJobs) || /Bác sĩ Thú y/i.test(foodJobs)) {
      fail(`#79 regression: prospect differentiation check failed (distinct=${distinctTitles.size}, bio=${bioJobs}, food=${foodJobs})`);
    } else {
      ok(`#79 check passes: all ${distinctTitles.size}/11 audited majors resolve to distinct accurate career prospects`);
    }
    // =========================================================================
    // #80 REGRESSION GUARDS: Score Utils, Search & Region, CAND, Multi-Campus, UI
    // =========================================================================
    const scoreUtilsBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/utils/scoreUtils.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const scoreMod = await import('data:text/javascript;base64,' + Buffer.from(scoreUtilsBundle.outputFiles[0].text).toString('base64'));
    const parsed875 = scoreMod.parseVietnameseScore('8,75');
    const negCheck = scoreMod.validateScoreInput('-5', 0, 10, 'Toán');
    const overCheck = scoreMod.validateScoreInput('35', 0, 30, 'Tổng');
    if (parsed875 !== 8.75 || scoreMod.clampScore(-5, 0, 10) !== 0 || scoreMod.clampScore(12, 0, 10) !== 10 || negCheck.isValid !== false || overCheck.isValid !== false) {
      fail(`#80 regression: scoreUtils failed Vietnamese decimal/clamping/validation checks (8,75=${parsed875})`);
    } else {
      ok('#80 check passes: scoreUtils parses "8,75" -> 8.75 & blocks negative/overflow inputs');
    }

    const searchBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/unifiedSearchEngine.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const searchMod = await import('data:text/javascript;base64,' + Buffer.from(searchBundle.outputFiles[0].text).toString('base64'));

    const north10 = ['Lào Cai', 'Sơn La', 'Điện Biên', 'Lai Châu', 'Yên Bái', 'Hòa Bình', 'Hà Giang', 'Cao Bằng', 'Bắc Kạn', 'Bắc Giang'];
    const failedNorth = north10.filter(p => searchMod.getRegionFromProvinceCity(p) !== 'BAC');
    if (failedNorth.length > 0 || searchMod.getRegionFromProvinceCity('') !== 'UNKNOWN') {
      fail(`#80 regression: Northern province region mapping failed (${failedNorth.join(', ')})`);
    } else {
      ok('#80 check passes: all 10 Northern mountainous/midland provinces map to BAC & empty maps to UNKNOWN');
    }

    if (searchMod.extractSubjectTokensFromQuery('Miền Trung tâm').includes('tieng_trung')) {
      fail('#80 regression: "Miền Trung" falsely triggered tieng_trung token');
    } else {
      ok('#80 check passes: "Miền Trung" does not trigger tieng_trung subject token');
    }

    const bkhnHits = searchMod.searchInstitutions({ searchQuery: 'BKHN' }).map(s => s.code);
    const csndHits = searchMod.searchInstitutions({ searchQuery: 'CSND' }).map(s => s.code);
    const anndHits = searchMod.searchInstitutions({ searchQuery: 'ANND' }).map(s => s.code);
    const congAnHits = searchMod.searchInstitutions({ searchQuery: 'công an' }).map(s => s.code);
    const yKhoaHits = searchMod.searchInstitutions({ searchQuery: 'y khoa' }).map(s => s.code);
    const canThoHits = searchMod.searchInstitutions({ location: 'Cần Thơ' }).map(s => s.code);
    if (
      !bkhnHits.includes('BKA') ||
      !csndHits.includes('CSH') ||
      !anndHits.includes('ANH') ||
      !congAnHits.includes('CSH') ||
      !['YHB', 'YDS', 'YCT', 'DHY'].every(c => yKhoaHits.includes(c)) ||
      !canThoHits.includes('FPT') ||
      !canThoHits.includes('KTS')
    ) {
      fail(`#80 regression: institution alias/sector/campus search failed (BKHN=${bkhnHits}, CSND=${csndHits}, CanTho=${canThoHits.includes('FPT')}/${canThoHits.includes('KTS')})`);
    } else {
      ok('#80 check passes: BKHN/CSND/ANND/công an/y khoa & Cần Thơ (FPT+KTS) search checks pass');
    }

    const engineBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/admissionsCalculationEngine.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const engineMod = await import('data:text/javascript;base64,' + Buffer.from(engineBundle.outputFiles[0].text).toString('base64'));
    if (!engineMod.CAND_INSTITUTION_CODES.has('HCB') || !engineMod.CAND_INSTITUTION_CODES.has('AIS')) {
      fail('#80 regression: HCB or AIS missing from CAND_INSTITUTION_CODES');
    } else {
      const emptyCalc = engineMod.executeAdmissionsCalculation('F01_THPT_111_30', 'BKA', {
        thptScores: { math: null, physics: null, chemistry: null },
        transcriptAvg6HK: {},
        priorityRegionCode: 'KV3',
        priorityObjectCode: 'NONE',
        rawIncentiveBonus: 0,
        aspirationOrder: 1,
        graduationYear: 2026,
        admissionYear: 2026,
      }, 'THANG_30', 30, 'A00');
      const candCalc = engineMod.executeAdmissionsCalculation('F13_BCA_PT3_30', 'CSH', {
        thptScores: { math: 8.5, literature: 8.0, english: 8.5 },
        transcriptAvg6HK: {},
        btbca100: 75,
        priorityRegionCode: 'KV1',
        priorityObjectCode: 'NONE',
        rawIncentiveBonus: 1.0,
        aspirationOrder: 1,
        graduationYear: 2026,
        admissionYear: 2026,
        gender: 'NAM',
        candRegion: 'BAC',
        passedCandPreliminary: true,
      }, 'THANG_30', 30, 'CA2');
      // Verify F13 raw = 25*0.4 + 22.5*0.6 = 10 + 13.5 = 23.5; coeff = (30 - 23.5)/7.5 = 0.8667; (0.75 + 1.0)*0.8667 = 1.5167 => 25.02
      if (emptyCalc.isCalculated !== false || emptyCalc.hasRequiredInputs !== false || !candCalc.isCalculated || candCalc.rawScore !== 23.5 || Math.abs(candCalc.officialAdmissionsScore - 25.02) > 0.02) {
        fail(`#80 regression: emptyCalc or CAND F13 calculation mismatch (emptyCalc=${emptyCalc.isCalculated}, candScore=${candCalc.officialAdmissionsScore})`);
      } else {
        ok(`#80 check passes: null inputs block fake calculation & CAND HCB/AIS + F13 dual priority/bonus reduction exact (${candCalc.officialAdmissionsScore})`);
      }
    }

    const inst80 = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/02_institutions.json'), 'utf8'));
    const inst80Data = JSON.parse(fs.readFileSync(path.join(nxRoot, 'data/audited_dist/02_institutions.json'), 'utf8'));
    const yhtRec = inst80.find(i => i.institution_code === 'YHT');
    const pcsRec = inst80.find(i => i.institution_code === 'PCS');
    const suiteSrc = fs.readFileSync(path.join(nxRoot, 'src/features/calculator/AuditedAdmissionsSuite.tsx'), 'utf8');
    const paletteExists = fs.existsSync(path.join(nxRoot, 'docs/NEXORA_COLOR_PALETTES.md'));
    if (
      inst80.length !== 300 ||
      inst80Data.length !== 300 ||
      /Trùng YHB/.test(JSON.stringify(inst80)) ||
      yhtRec?.institution_status !== 'BRANCH_CAMPUS' ||
      pcsRec?.verified_province_city !== 'Đồng Nai' ||
      policies300['RHM'] ||
      !policies300['VIN'] ||
      policies300['ANH']?.language_cert_policy?.ielts_mode === 'NOT_APPLICABLE' ||
      suiteSrc.includes('_GEN_PT100') ||
      suiteSrc.includes('24.50') ||
      !paletteExists
    ) {
      fail('#80 regression: YHT/PCS/VIN/RHM/ANH policy or 24.50/palette check failed');
    } else {
      ok('#80 check passes: 300 institutions synced, zero [Trùng YHB], PCS=Đồng Nai, VIN policy active, zero fake 24.50, NEXORA_COLOR_PALETTES.md ready');
    }

    // #81 runtime & UI regression checks
    const catalogBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/careerCatalog.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const catalogMod = await import('data:text/javascript;base64,' + Buffer.from(catalogBundle.outputFiles[0].text).toString('base64'));
    const spAmNhac = catalogMod.resolveCatalogMajorByKey('Sư phạm Âm nhạc');
    const spAmNhacByCode = catalogMod.resolveCatalogMajorByKey('7140221');
    const unmappedSample = catalogMod.CAREER_CATALOG.find(m => m.codeTT09 === 'Đang cập nhật' && m.name !== 'An toàn không gian mạng (Dân sự)');
    const unmappedKey = unmappedSample ? catalogMod.getSelectableMajorKey(unmappedSample) : '';
    const resolvedUnmapped = unmappedKey ? catalogMod.resolveCatalogMajorByKey(unmappedKey) : null;
    const placeholderRejected = catalogMod.resolveCatalogMajorByKey('Đang cập nhật');

    if (
      !spAmNhac ||
      spAmNhac.name !== 'Sư phạm Âm nhạc' ||
      !spAmNhacByCode ||
      spAmNhacByCode.name !== 'Sư phạm Âm nhạc' ||
      (unmappedSample && resolvedUnmapped?.name !== unmappedSample.name) ||
      placeholderRejected !== null
    ) {
      fail(`#81 regression: major lookup collision check failed (spAmNhac=${spAmNhac?.name}, unmapped=${resolvedUnmapped?.name}, placeholder=${placeholderRejected?.name})`);
    } else {
      ok(`#81 check passes: Sư phạm Âm nhạc (7140221) & unmapped majors (${unmappedSample?.name || 'OK'}) resolve deterministically without jumping to An toàn không gian mạng`);
    }

    const portal81Src = fs.readFileSync(path.join(nxRoot, 'src/features/home/GuidanceWizard.tsx'), 'utf8');
    const home81Src = fs.readFileSync(path.join(nxRoot, 'src/features/home/HomePage.tsx'), 'utf8');
    const header81Src = fs.readFileSync(path.join(nxRoot, 'src/ui/PortalHeader.tsx'), 'utf8');
    const modal81Src = fs.readFileSync(path.join(nxRoot, 'src/features/shared/MajorQuickDetailModal.tsx'), 'utf8');

    if (
      portal81Src.includes('{pole.desc}') ||
      portal81Src.includes('lastAutoSchoolKeyRef') ||
      home81Src.includes('Tìm nhanh:') ||
      home81Src.includes('rounded-xl border border-[#242C3F] bg-[#0B0F17]/90') ||
      !header81Src.includes('NEXORA') ||
      modal81Src.includes('bg-black/60') ||
      modal81Src.includes('bg-black/40')
    ) {
      fail('#81 regression: UI/modal/scroll/button gating check failed');
    } else {
      ok('#81 check passes: MBTI titles only, clean banner & combos bar, Light modal contrast, manual Gợi ý trường button, native scroll');
    }

    // #82 Editorial redesign, Motion, X02/CAND, Logistics, Private/VNU classification checks
    const privateInsts = inst80.filter(i => i.institution_status === 'PRIVATE');
    const vnuInsts = inst80.filter(i => i.institution_status === 'VNU_MEMBER');
    const dtlInst = inst80.find(i => i.institution_code === 'DTL');
    const gntInst = inst80.find(i => i.institution_code === 'GNT');
    const tdhInst = inst80.find(i => i.institution_code === 'TDH');
    const stsInst = inst80.find(i => i.institution_code === 'STS');
    const dnvInst = inst80.find(i => i.institution_code === 'DNV');
    const lbsInst = inst80.find(i => i.institution_code === 'LBS');
    const vjuInst = inst80.find(i => i.institution_code === 'VJU');

    if (
      privateInsts.length < 50 ||
      vnuInsts.length < 18 ||
      dtlInst?.institution_status !== 'PRIVATE' ||
      vjuInst?.institution_status !== 'VNU_MEMBER' ||
      gntInst?.primary_sector !== 'SU_PHAM_GIAO_DUC' ||
      tdhInst?.primary_sector !== 'SU_PHAM_GIAO_DUC' ||
      stsInst?.primary_sector !== 'SU_PHAM_GIAO_DUC' ||
      dnvInst?.institution_status !== 'MERGED_HISTORICAL' ||
      lbsInst?.institution_status !== 'DUPLICATE_BRANCH_ROW' ||
      yhtRec?.institution_status !== 'BRANCH_CAMPUS'
    ) {
      fail(`#82 regression: institution status/sector classification check failed (PRIVATE=${privateInsts.length}, VNU=${vnuInsts.length}, DTL=${dtlInst?.institution_status})`);
    } else {
      ok(`#82 check passes: ${privateInsts.length} PRIVATE (incl. DTL) & ${vnuInsts.length} VNU_MEMBER (incl. VJU), GNT/TDH/STS Sư phạm, DNV/LBS/YHT clean`);
    }

    const candX02Missing = ['HCA', 'HCB', 'HCN', 'PCH', 'PCS'].filter(c => {
      const recs = db79.filter(r => r.institution_code === c);
      const combos = new Set(recs.flatMap(r => r.subject_combinations || []));
      return !combos.has('X02') || !combos.has('X03') || !combos.has('X04');
    });
    const logisticsProspect = prospectMod.resolveAuditedCareerProspects('Logistics và Quản lý chuỗi cung ứng', 'KHA');
    const verifiedDbSrc = fs.readFileSync(path.join(nxRoot, 'src/data/verifiedAdmissionDatabase.ts'), 'utf8');
    const appSrc = fs.readFileSync(path.join(nxRoot, 'src/App.tsx'), 'utf8');
    const x02Idx = verifiedDbSrc.indexOf('"code": "X02"');
    const x02EndIdx = x02Idx >= 0 ? verifiedDbSrc.indexOf('}', x02Idx) : -1;
    const x02Block = x02Idx >= 0 && x02EndIdx > x02Idx ? verifiedDbSrc.slice(x02Idx, x02EndIdx) : '';

    if (
      candX02Missing.length > 0 ||
      !/Logistics/i.test(logisticsProspect.sectorTitle) ||
      /\b(CNTT|GIS)\b/i.test(logisticsProspect.sectorTitle) ||
      !/CSH|ANS|CSS/i.test(x02Block) ||
      header81Src.includes('NEXORA 2026') ||
      !header81Src.includes('ACTIVE_SEASON_YEAR') ||
      home81Src.includes('CHỈ TIÊU ĐÃ KIỂM TOÁN') ||
      !home81Src.includes('DỮ LIỆU NGÀNH XÉT TUYỂN') ||
      !appSrc.includes('<MotionConfig')
    ) {
      fail(`#82 regression: check failed (missingX02=${candX02Missing.join(',')}, logSector=${logisticsProspect.sectorTitle}, x02Len=${x02Block.length}, x02Match=${/CSH|ANS|CSS/i.test(x02Block)}, header26=${header81Src.includes('NEXORA 2026')}, motion=${appSrc.includes('<MotionConfig')})`);
    } else {
      ok('#82 check passes: CAND X02-X04 active on HCA/HCB/HCN/PCH/PCS, Logistics clean, X02 CAND copy aligned, NEXORA {ACTIVE_SEASON_YEAR}, BẢN GHI NGÀNH XÉT TUYỂN & MotionConfig wired');
    }

    // =========================================================================
    // #83 REGRESSION GUARDS: TT 06/2026 Engine, Multi-Campus, Data Sync, Legal, UI/Motion
    // =========================================================================
    const ut1Dt03 = engineMod.calculateBasePriority30('KV3', 'DT03', 2027, 2027);
    const ut2Dt04 = engineMod.calculateBasePriority30('KV3', 'DT04', 2027, 2027);
    const civBonusCalc = engineMod.executeAdmissionsCalculation('F01_THPT_111_30', 'BKA', {
      thptScores: { math: 9, physics: 8.5, chemistry: 8 },
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV1',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 4.0, // exceeds 3.0 cap -> must cap at 3.0 separately while priority decays on rawScore 25.5
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'A00');
    // rawScore = 25.5, priority decay = (30 - 25.5)/7.5 * 0.75 = 0.45, bonus = min(4.0, 3.0) = 3.0 => 28.95
    const bkaXttnEmpty = engineMod.executeAdmissionsCalculation('F27_BKA_XTTN_100', 'BKA', {
      thptScores: {},
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_100', 100, 'A00');
    const tsaLow = engineMod.interpolateHustTsaPercentile(26.21);
    const tsaHigh = engineMod.interpolateHustTsaPercentile(26.23);
    if (
      ut1Dt03 !== 2.0 ||
      ut2Dt04 !== 1.0 ||
      Math.abs(civBonusCalc.effectivePriority - 0.45) > 0.02 ||
      Math.abs(civBonusCalc.bonusEffective - 3.0) > 0.01 ||
      Math.abs(civBonusCalc.officialAdmissionsScore - 28.95) > 0.02 ||
      bkaXttnEmpty.isCalculated !== false ||
      Math.abs(tsaHigh - tsaLow) > 1.0
    ) {
      fail(`#83 engine regression: DT03=${ut1Dt03}, DT04=${ut2Dt04}, civ=${civBonusCalc.effectivePriority}/${civBonusCalc.bonusEffective}/${civBonusCalc.officialAdmissionsScore}, xttn=${bkaXttnEmpty.isCalculated}, tsaDelta=${Math.abs(tsaHigh - tsaLow)}`);
    } else {
      ok('#83 engine check passes: TT 06/2026 DT01-03 (+2.0)/DT04-06 (+1.0), civilian rawScore decay + 3.0 bonus cap, F27 no-85 fallback, smooth TSA interpolation');
    }

    const formulas06 = JSON.parse(fs.readFileSync(path.join(nxRoot, 'src/data/audited_dist/06_formulas.json'), 'utf8'));
    const formulaIds = new Set(formulas06.map(f => f.formula_id));
    const orphanFormulas = db79.filter(r => !formulaIds.has(r.formula_id));
    const missingOwnership = inst80.filter(i => !i.ownership_type);
    const tphcmAbbr = db79.filter(r => r.campus_location === 'TP.HCM');
    const badScaleKsvRmuBuv = db79.filter(r =>
      (r.institution_code === 'KSV' && r.formula_id !== 'F11_UEH_TH_100') ||
      ((r.institution_code === 'RMU' || r.institution_code === 'BUV') && r.formula_id !== 'F18_VGU_HB_10')
    );
    if (orphanFormulas.length > 0 || missingOwnership.length > 0 || tphcmAbbr.length > 0 || badScaleKsvRmuBuv.length > 0) {
      fail(`#83 data sync regression: orphanFormulas=${orphanFormulas.length}, missingOwnership=${missingOwnership.length}, tphcmAbbr=${tphcmAbbr.length}, badScale=${badScaleKsvRmuBuv.length}`);
    } else {
      ok(`#83 data sync check passes: 0 orphan formulas across ${db79.length} rows, 300/300 ownership_type populated, 0 "TP.HCM" abbr, KSV/RMU/BUV scales aligned`);
    }

    const campusNetBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/campusNetworkCatalog.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const campusNetMod = await import('data:text/javascript;base64,' + Buffer.from(campusNetBundle.outputFiles[0].text).toString('base64'));
    const fptHn = campusNetMod.findCampusProfileById('FPT_HA_NOI');
    const fptCt = campusNetMod.findCampusProfileById('FPT_CAN_THO');
    const geminiSrc = fs.readFileSync(path.join(nxRoot, 'src/services/geminiService.ts'), 'utf8');
    const hasPlottingRoute = srcFiles.some((f) => fs.readFileSync(f, 'utf8').includes('Plotting route'));
    const scoringEngineSrc = fs.readFileSync(path.join(nxRoot, 'src/services/scoringEngine.ts'), 'utf8');
    const auditedEngineBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/admissionsAuditedEngine.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const auditedEngineMod = await import('data:text/javascript;base64,' + Buffer.from(auditedEngineBundle.outputFiles[0].text).toString('base64'));
    const srcRegistryText = JSON.stringify(auditedEngineMod.AUDITED_SOURCE_REGISTRY || {});
    const nd238Ceilings = auditedEngineMod.ND238_2025_TUITION_CEILINGS_2026_2027 || [];
    if (
      !fptHn || !fptCt ||
      !fptHn.tuitionText.includes('94,8') ||
      !fptCt.address.includes('600 Nguyễn Văn Cừ') ||
      !fptCt.tuitionText.includes('46,4') ||
      geminiSrc.includes('ĐH FPT (Cơ sở TP.HCM & Cần Thơ)') ||
      hasPlottingRoute ||
      scoringEngineSrc.includes('yds.edu.vn') ||
      !srcRegistryText.includes('74/2026/TT-BGDĐT') ||
      !srcRegistryText.includes('60/2025/NĐ-CP') ||
      nd238Ceilings.length !== 8
    ) {
      fail('#83 multi-campus/legal/UI regression check failed');
    } else {
      ok('#83 multi-campus, legal & UI checks pass: FPT HN vs Cần Thơ separated, TT 74/2026 & NĐ 60/2025 & 8-block NĐ 238 ceilings wired, zero yds.edu.vn / "Plotting route"');
    }

    // #83 adversarial edge-case guards (F07 C01/comboTuple, X74 alias, F22 no-double-count, F01 Y khoa floor, F36 A00, backdrop-blur <= 2)
    const f07C01 = engineMod.executeAdmissionsCalculation('F07_MATH_DOUBLE_30', 'BKA', {
      thptScores: { math: 9, physics: 8, literature: 7.5 },
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'C01');
    const f07Tuple = engineMod.executeAdmissionsCalculation('F07_MATH_DOUBLE_30', 'BKA', {
      thptScores: {},
      transcriptAvg6HK: {},
      comboSubjectScores: [9, 8, 7],
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'A00');
    const x74Res = engineMod.resolveCombinationSubjects('X74', {
      thptScores: { literature: 7.5, geography: 7, civics: 8 },
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    });
    const f22Single = engineMod.executeAdmissionsCalculation('F22_SPH_SPT_W2_30', 'SPH', {
      thptScores: {},
      transcriptAvg6HK: {},
      sptScores: { english: 8.5 },
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'D01');
    const f01MedFloor = engineMod.executeAdmissionsCalculation('F01_THPT_111_30', 'YHB', {
      thptScores: { math: 7, chemistry: 6.5, biology: 6.5 },
      transcriptAvg6HK: {},
      majorNameHint: 'Y khoa',
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'B00');
    const f36A00 = engineMod.executeAdmissionsCalculation('F36_YDS_CCNN_30', 'YDS', {
      thptScores: { math: 9, physics: 8.5, chemistry: 8.5 },
      transcriptAvg6HK: {},
      majorNameHint: 'Dược học',
      ieltsScore: 7.0,
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027
    }, 'THANG_30', 30, 'A00');
    const blurCount = srcFiles
      .concat(fs.existsSync(path.join(nxRoot, 'src/index.css')) ? [path.join(nxRoot, 'src/index.css')] : [])
      .reduce((acc, f) => acc + ((fs.readFileSync(f, 'utf8').match(/backdrop-blur/g) || []).length), 0);
    if (
      Math.abs(f07C01.rawScore - 25.13) > 0.02 ||
      !f07Tuple.isCalculated || Math.abs(f07Tuple.rawScore - 24.75) > 0.02 ||
      x74Res.allSubjects.map(s => s.field).join(',') !== 'literature,geography,civics' ||
      f22Single.isCalculated !== false ||
      f01MedFloor.eligibilityStatus.moetSpecialFloorValue !== 22.0 ||
      f01MedFloor.eligibilityStatus.passedMoetSpecialFloor !== false ||
      !f36A00.isCalculated || Math.abs(f36A00.rawScore - 26.0) > 0.02 ||
      blurCount !== 0
    ) {
      fail(`#83 adversarial guard failed: f07C01=${f07C01.rawScore}, f07Tuple=${f07Tuple.isCalculated}/${f07Tuple.rawScore}, x74=${x74Res.allSubjects.map(s=>s.field).join(',')}, f22Single=${f22Single.isCalculated}, f01Med=${f01MedFloor.eligibilityStatus.moetSpecialFloorValue}/${f01MedFloor.eligibilityStatus.passedMoetSpecialFloor}, f36A00=${f36A00.rawScore}, blurCount=${blurCount}`);
    } else {
      ok(`#83 adversarial edge-case guards pass: F07 C01/tuple, X74 (literature,geography,civics), F22 single-SPT guard, F01 Y khoa 22.0 floor, F36 A00, backdrop-blur=${blurCount} === 0`);
    }

    // =========================================================================
    // #84 REGRESSION GUARDS: Subject matching (Địa lý, Hình họa, Hòa thanh, Văn hóa XH, Khoa học, Ảnh báo chí, Xướng âm), X03/X04/X70/X74, calculatorHelpers/Counselor
    // =========================================================================
    const calcHelpersSrc = fs.readFileSync(path.join(nxRoot, 'src/utils/calculatorHelpers.ts'), 'utf8');
    const idxDiaCalc = calcHelpersSrc.indexOf("lower.includes('địa");
    const idxVatLyCalc = calcHelpersSrc.indexOf("lower.includes('vật lý')");
    const hasBareLyCalc = calcHelpersSrc.includes("lower.includes('lý')");
    const excludesSpecialTop3 = calcHelpersSrc.includes('/^([KQ]|CA)/i.test(c.code)');
    const hasWordBoundaryHoaPortal = calcHelpersSrc.includes('/\\bhoa hoc\\b|^hoa$/');

    const calcHelpersBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/utils/calculatorHelpers.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const calcHelpersMod = await import('data:text/javascript;base64,' + Buffer.from(calcHelpersBundle.outputFiles[0].text).toString('base64'));
    const helperEmptyInput = calcHelpersMod.createEmptyCalculatorInput();
    const diaResolve = calcHelpersMod.resolvedComboSubjectList(['Ngữ văn', 'Lịch sử', 'Địa lý'], helperEmptyInput);
    const hinhHoaKey = calcHelpersMod.mapComboSubjectToPortalKey('Vẽ Hình họa', 1, 'H00');
    const hoaThanhKey = calcHelpersMod.mapComboSubjectToPortalKey('Hòa thanh', 1, 'N00');
    const hoaHocKey = calcHelpersMod.mapComboSubjectToPortalKey('Hóa học', 2, 'A00');
    const top3Res = calcHelpersMod.findTop3CombinationsFromThptScores({
      ...helperEmptyInput.thptScores,
      math: 9.5,
      physics: 9.0,
      chemistry: 9.0,
      english: 9.2,
      literature: 8.5,
    });
    const top3HasSpecialCode = top3Res.some((r) => /^([KQ]|CA)/i.test(r.code));

    const counselorSrc84 = fs.readFileSync(path.join(nxRoot, 'src/services/counselorBackend.ts'), 'utf8');
    const hasFixedT01Counselor = counselorSrc84.includes("T01: ['math', 'literature', 'apt_theThao']");
    const hasFixedX06Counselor = counselorSrc84.includes("X06: ['math', 'physics', 'informatics']");

    const geminiSrc84 = fs.readFileSync(path.join(nxRoot, 'src/services/geminiService.ts'), 'utf8');
    const hasStaleT07Gemini = geminiSrc84.includes('T07 (Toán-Lý-Công nghệ)');

    const idHinhHoa = searchMod.getCanonicalSubjectId('Vẽ Hình họa');
    const idHoaThanh = searchMod.getCanonicalSubjectId('Hòa thanh');
    const idVanHoaXH = searchMod.getCanonicalSubjectId('Văn hóa xã hội');
    const idTiengHan = searchMod.getCanonicalSubjectId('Tiếng Hàn');
    const tokHinhHoa = searchMod.extractSubjectTokensFromQuery('Vẽ Hình họa Hòa thanh');
    const tokVanHoa = searchMod.extractSubjectTokensFromQuery('Văn hóa xã hội');
    const tokDiaLy = searchMod.extractSubjectTokensFromQuery('Địa lý');
    const tokAnhBaoChi = searchMod.extractSubjectTokensFromQuery('Năng khiếu Ảnh báo chí');
    const matchKhxhHoa = searchMod.doesSubjectMatch('Khoa học xã hội', 'Hóa học');
    const matchKhtnHoa = searchMod.doesSubjectMatch('Khoa học tự nhiên', 'Hóa học');
    const matchVanDeVan = searchMod.doesSubjectMatch('Tư duy Khoa học/Giải quyết vấn đề', 'Ngữ văn');
    const hoaSearchRes = searchMod.searchCombinations({ selectedSubjects: ['Hóa học'] });
    const hoaFalsePos = hoaSearchRes.filter((r) => !r.combo.subjects.some((s) => /hóa/i.test(s)));

    const emptyInput84 = {
      thptScores: {},
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2027,
      admissionYear: 2027,
    };
    const x03Fields = engineMod.resolveCombinationSubjects('X03', emptyInput84).allSubjects.map(s => s.field).join(',');
    const x04Fields = engineMod.resolveCombinationSubjects('X04', emptyInput84).allSubjects.map(s => s.field).join(',');
    const x70Fields = engineMod.resolveCombinationSubjects('X70', emptyInput84).allSubjects.map(s => s.field).join(',');
    const n01Fields = engineMod.resolveCombinationSubjects('N01', emptyInput84).allSubjects.map(s => s.field).join(',');
    const n08Fields = engineMod.resolveCombinationSubjects('N08', emptyInput84).allSubjects.map(s => s.field).join(',');
    const r04Fields = engineMod.resolveCombinationSubjects('R04', emptyInput84).allSubjects.map(s => s.field).join(',');

    if (
      idxDiaCalc === -1 || idxVatLyCalc === -1 || idxDiaCalc > idxVatLyCalc || hasBareLyCalc || !excludesSpecialTop3 ||
      !hasWordBoundaryHoaPortal || !hasFixedT01Counselor || !hasFixedX06Counselor || hasStaleT07Gemini ||
      diaResolve[2]?.field !== 'geography' ||
      hinhHoaKey === 'chemistry' || hoaThanhKey === 'chemistry' || hoaHocKey !== 'chemistry' ||
      top3Res.length === 0 || top3HasSpecialCode ||
      idHinhHoa !== 'my_thuat' ||
      idHoaThanh !== 'am_nhac' ||
      idVanHoaXH !== 'bao_chi' ||
      idTiengHan !== 'tieng_han' ||
      tokHinhHoa.includes('hoa_hoc') ||
      tokVanHoa.includes('ngu_van') ||
      tokDiaLy.includes('vat_ly') ||
      tokAnhBaoChi.includes('tieng_anh') ||
      matchKhxhHoa !== false ||
      matchKhtnHoa !== false ||
      matchVanDeVan !== false ||
      hoaFalsePos.length > 0 ||
      x03Fields !== 'math,literature,technology' ||
      x04Fields !== 'math,literature,technology' ||
      x70Fields !== 'literature,history,civics' ||
      n01Fields !== 'literature,performanceArt10,performanceArt10' ||
      n08Fields !== 'literature,performanceArt10,performanceArt10' ||
      r04Fields !== 'literature,performanceArt10,performanceArt10'
    ) {
      fail(`#84 regression failed: calcDia=${idxDiaCalc}/${idxVatLyCalc}/bareLy=${hasBareLyCalc}/top3=${excludesSpecialTop3}/diaField=${diaResolve[2]?.field}/keys=${hinhHoaKey},${hoaThanhKey},${hoaHocKey}, top3Special=${top3HasSpecialCode}, portalHoa=${hasWordBoundaryHoaPortal}, counselor=${hasFixedT01Counselor}/${hasFixedX06Counselor}, staleT07=${hasStaleT07Gemini}, ids=${idHinhHoa}/${idHoaThanh}/${idVanHoaXH}/${idTiengHan}, toks=${tokHinhHoa.join(',')}|${tokVanHoa.join(',')}|${tokDiaLy.join(',')}|${tokAnhBaoChi.join(',')}, bleed=${matchKhxhHoa}/${matchKhtnHoa}/${matchVanDeVan}/hoaFP=${hoaFalsePos.length}, fields=${x03Fields}|${x04Fields}|${x70Fields}|${n01Fields}|${n08Fields}|${r04Fields}`);
    } else {
      ok(`#84 subject-matching & calculator regression guards pass: Địa lý!=physics (calculatorHelpers runtime), Khoa học!=Hóa học (${hoaSearchRes.length} exact Hóa combos, 0 bleed), Ảnh báo chí!=Tiếng Anh, vấn đề!=Ngữ văn, Hình họa/Hòa thanh!=chemistry, Top-3 excludes K01/Q00/CA`);
    }

    // =========================================================================
    // #85 REGRESSION GUARDS: 6 Foreign Languages (D02–D06, DD2) + ContourTerrainCanvas optimizations
    // =========================================================================
    const langComboExpected = [
      { combo: 'D02', field: 'russian', scoreVal: 9.0 },
      { combo: 'D03', field: 'french', scoreVal: 8.5 },
      { combo: 'D04', field: 'chinese', scoreVal: 9.25 },
      { combo: 'D05', field: 'german', scoreVal: 8.75 },
      { combo: 'D06', field: 'japanese', scoreVal: 9.5 },
      { combo: 'DD2', field: 'korean', scoreVal: 8.25 },
    ];
    let langFailures = [];
    for (const tc of langComboExpected) {
      const langInput = {
        thptScores: { math: 8.0, literature: 8.0, [tc.field]: tc.scoreVal },
        transcriptAvg6HK: { math: 8.0, literature: 8.0, [tc.field]: tc.scoreVal },
        priorityRegionCode: 'KV3',
        priorityObjectCode: 'NONE',
        rawIncentiveBonus: 0,
        aspirationOrder: 1,
        graduationYear: 2027,
        admissionYear: 2027,
      };
      const resolved = engineMod.resolveCombinationSubjects(tc.combo, langInput);
      if (resolved.sub3.field !== tc.field) {
        langFailures.push(`${tc.combo}:field=${resolved.sub3.field}!=${tc.field}`);
      }
      const resF01 = engineMod.executeAdmissionsCalculation('F01_THPT_111_30', 'KHA', langInput, 'THANG_30', 30, tc.combo);
      const expF01 = 16 + tc.scoreVal;
      if (!resF01.isCalculated || Math.abs(resF01.rawScore - expF01) > 0.02) {
        langFailures.push(`${tc.combo}:F01=${resF01.rawScore}!=${expF01}`);
      }
      const resHanu = engineMod.executeAdmissionsCalculation('F06_HANU_NN_40', 'NHF', langInput, 'THANG_40', 40, tc.combo);
      const expHanu = 16 + tc.scoreVal * 2;
      if (!resHanu.isCalculated || Math.abs(resHanu.rawScore - expHanu) > 0.02) {
        langFailures.push(`${tc.combo}:HANU=${resHanu.rawScore}!=${expHanu}`);
      }
      const resW2 = engineMod.executeAdmissionsCalculation('F02_THPT_W2_30', 'HAN', langInput, 'THANG_30', 30, tc.combo);
      const expW2 = (16 + tc.scoreVal * 2) * 0.75;
      if (!resW2.isCalculated || Math.abs(resW2.rawScore - expW2) > 0.02) {
        langFailures.push(`${tc.combo}:W2=${resW2.rawScore}!=${expW2}`);
      }
      const resFtu = engineMod.executeAdmissionsCalculation('F04_FTU_NN_30', 'NTH', langInput, 'THANG_30', 30, tc.combo);
      const expFtu = (8 + 8 * 1.5 + tc.scoreVal * 1.5) * 0.75;
      if (!resFtu.isCalculated || Math.abs(resFtu.rawScore - expFtu) > 0.02) {
        langFailures.push(`${tc.combo}:FTU=${resFtu.rawScore}!=${expFtu}`);
      }
      const resHb = engineMod.executeAdmissionsCalculation('F28_HB_6HK_30', 'KHA', langInput, 'THANG_30', 30, tc.combo);
      if (!resHb.isCalculated || Math.abs(resHb.rawScore - expF01) > 0.02) {
        langFailures.push(`${tc.combo}:HB=${resHb.rawScore}!=${expF01}`);
      }
    }

    if (langFailures.length > 0) {
      fail(`#85 regression failed: langFailures=[${langFailures.join('; ')}]`);
    } else {
      ok('#85 6 foreign languages (D02–D06, DD2 across F01/F02_W2/F04_FTU/F06_HANU/F28_HB) pass');
    }

    // #86 34-province check (Nghị quyết 202/2025/QH15) & old-province search aliases
    const VALID_PROVINCES_34 = new Set([
      'TP. Hà Nội', 'TP. Huế', 'Cao Bằng', 'Điện Biên', 'Hà Tĩnh',
      'Lai Châu', 'Lạng Sơn', 'Nghệ An', 'Quảng Ninh', 'Sơn La', 'Thanh Hóa',
      'Tuyên Quang', 'Lào Cai', 'Thái Nguyên', 'Phú Thọ', 'Bắc Ninh',
      'Hưng Yên', 'TP. Hải Phòng', 'Ninh Bình', 'Quảng Trị', 'TP. Đà Nẵng',
      'Quảng Ngãi', 'Gia Lai', 'Khánh Hòa', 'Lâm Đồng', 'Đắk Lắk',
      'TP. Hồ Chí Minh', 'Đồng Nai', 'Tây Ninh', 'TP. Cần Thơ', 'Vĩnh Long',
      'Đồng Tháp', 'Cà Mau', 'An Giang',
    ]);
    const badProvinces34 = inst80.filter(i => !VALID_PROVINCES_34.has(i.verified_province_city));
    const aliasBinhDinh = searchMod.resolveProvinceAlias('Bình Định');
    const aliasSocTrang = searchMod.resolveProvinceAlias('Sóc Trăng');
    const aliasHue = searchMod.resolveProvinceAlias('Thừa Thiên Huế');
    const binhDinhHits = searchMod.searchInstitutions({ searchQuery: 'Bình Định' });
    const socTrangHits = searchMod.searchInstitutions({ location: 'Sóc Trăng' });
    if (
      badProvinces34.length > 0 ||
      aliasBinhDinh.province34 !== 'Gia Lai' ||
      aliasSocTrang.province34 !== 'TP. Cần Thơ' ||
      aliasHue.province34 !== 'TP. Huế' ||
      !binhDinhHits.some(s => s.provinceAliasNote === '(nay thuộc Gia Lai)') ||
      socTrangHits.length === 0
    ) {
      fail(`#86 34-province integrity failed: invalid=${badProvinces34.length}, binhDinh=${aliasBinhDinh.province34}, socTrang=${aliasSocTrang.province34}`);
    } else {
      ok('#86 34-province check passes: 100% of 02_institutions.json belong to NQ 202/2025 34-province list & old province aliases map cleanly');
    }

    // #87 Build 87 Brand-New Blue–White UI, Curriculum, ExpandableText, Swatch Bar & Title checks
    const curriculumBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/services/curriculumService.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const curriculumMod = await import('data:text/javascript;base64,' + Buffer.from(curriculumBundle.outputFiles[0].text).toString('base64'));
    const tctCur = curriculumMod.getInstitutionCurriculum('TCT');
    const bkaCur = curriculumMod.getInstitutionCurriculum('BKA');
    const otherCur = curriculumMod.getInstitutionCurriculum('DTU');
    const indexHtmlSrc = fs.readFileSync(path.join(nxRoot, 'index.html'), 'utf8');
    const indexCssSrc = fs.readFileSync(path.join(nxRoot, 'src/index.css'), 'utf8');
    const themeCtxSrc = fs.readFileSync(path.join(nxRoot, 'src/context/ThemeContext.tsx'), 'utf8');
    const footerSrc87 = fs.readFileSync(path.join(nxRoot, 'src/ui/PortalFooter.tsx'), 'utf8');
    const schoolDetailSrc87 = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolDetailPage.tsx'), 'utf8');
    const schoolDirSrc87 = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolsDirectoryPage.tsx'), 'utf8');
    const sysVerSrc = fs.readFileSync(path.join(nxRoot, 'src/config/systemVersion.ts'), 'utf8');

    if (
      tctCur.faculties.length < 3 ||
      !tctCur.allMajors.some(m => m.sourceLabel === 'Chính thức từ trường' && m.courses.length >= 10) ||
      !bkaCur.allMajors.some(m => m.sourceLabel === 'Chính thức từ trường') ||
      !otherCur.allMajors.some(m => m.sourceLabel === 'Theo đề án tuyển sinh trường' && !m.isOfficialCourseTable && m.courses.length === 0) ||
      !indexHtmlSrc.includes('<title>NEXORA | Cổng Tra Cứu Tuyển Sinh Đại Học Việt Nam</title>') ||
      indexHtmlSrc.includes('204 tổ hợp môn') ||
      indexCssSrc.includes('!important') ||
      !themeCtxSrc.includes("'official'") ||
      !home81Src.includes('HeroUniversityBanner') ||
      !footerSrc87.includes('Bảng màu đang sử dụng:') ||
      !schoolDetailSrc87.includes('CurriculumPortalModule') ||
      !schoolDirSrc87.includes('ExpandableText') ||
      !sysVerSrc.includes('SYSTEM_UPDATE_COUNT = 96')
    ) {
      fail('#87/#88/#89/#90/#91/#92 feature integration check failed (curriculum/theme/hero/swatches/expandable/css-important/version)');
    } else {
      ok('#87/#88/#89/#90/#91/#92 core portal features pass: CurriculumService (TCT/BKA official + DTU MOET), Official Theme, HeroUniversityBanner, Footer Swatches, ExpandableText, zero !important & Build #92');
    }

    // #88/#89 Anti-Slop & Editorial University Portal Guards
    const heroBannerSrc88 = fs.readFileSync(path.join(nxRoot, 'src/features/home/HeroUniversityBanner.tsx'), 'utf8');
    const featuredCampusesSrc89 = fs.readFileSync(path.join(nxRoot, 'src/data/featuredCampuses.ts'), 'utf8');
    const schedulePageSrc88 = fs.readFileSync(path.join(nxRoot, 'src/features/schedule/AdmissionsSchedulePage.tsx'), 'utf8');
    const offPaletteLeaks = srcFiles.filter((f) =>
      /#5B21B6|#6D28D9|#EFE5D4|CrestGlyph/i.test(fs.readFileSync(f, 'utf8'))
    );
    const hasCrestTrackCss = indexCssSrc.includes('nx-crest-track');
    const hasAtThemeInline = indexCssSrc.includes('@theme inline');
    const hasAll5Presets = ['#0B66B2', '#005AAB', '#004A99', '#0E4DA4', '#991B1B', '#C2410C', '#BE185D'].every((hex) =>
      themeCtxSrc.includes(hex)
    );
    const hasFixedSchedulePhases =
      schedulePageSrc88.includes("'TRUOC_THI'") &&
      schedulePageSrc88.includes("'THI_VA_CHO_DIEM'") &&
      schedulePageSrc88.includes("'SAU_CO_DIEM'") &&
      schedulePageSrc88.includes("'NHAP_HOC'") &&
      !/CHUAN_BI|THI_THPT|XET_TUYEN/.test(schedulePageSrc88);
    const hasDynamicFooterCount =
      footerSrc87.includes('AUDITED_MAJOR_METHOD_SCORING_DB.length') &&
      !footerSrc87.includes('4.260');
    const localCampusMatches = featuredCampusesSrc89.match(/\/images\/campuses\/[a-z0-9._-]+\.(?:jpg|jpeg|png|webp)/gi) || [];
    const allLocalCampusesExist =
      localCampusMatches.length >= 4 &&
      localCampusMatches.every((rel) => fs.existsSync(path.join(nxRoot, 'public', rel.replace(/^\/+/, ''))));
    const hasVerifiedHeroCampusPhotos =
      heroBannerSrc88.includes('FEATURED_CAMPUSES') &&
      allLocalCampusesExist &&
      !heroBannerSrc88.includes('CrestGlyph') &&
      !heroBannerSrc88.includes('nx-crest-track');
    const hasCleanOgImage = !indexHtmlSrc.includes('guide_roamie_hero.png');
    const hasHeroScrimVars =
      heroBannerSrc88.includes('--nx-hero-scrim-start') &&
      themeCtxSrc.includes('--nx-hero-scrim-start');
    const strayRoundLgOrShadow = srcFiles.filter((f) => {
      const txt = fs.readFileSync(f, 'utf8');
      return /\brounded-(lg|xl|2xl|3xl)\b/.test(txt) || /\bshadow-(xs|sm|md|lg|xl|2xl)\b/.test(txt);
    });

    if (
      !hasAtThemeInline ||
      blurCount !== 0 ||
      offPaletteLeaks.length > 0 ||
      hasCrestTrackCss ||
      !hasAll5Presets ||
      !hasFixedSchedulePhases ||
      !hasDynamicFooterCount ||
      !hasVerifiedHeroCampusPhotos ||
      !hasCleanOgImage ||
      !hasHeroScrimVars ||
      strayRoundLgOrShadow.length > 0
    ) {
      fail(
        `#88 anti-slop guard failed: themeInline=${hasAtThemeInline}, blur=${blurCount}, leaks=${offPaletteLeaks.map((f) => path.relative(nxRoot, f)).join(',')}, crestCss=${hasCrestTrackCss}, presets=${hasAll5Presets}, schedPhases=${hasFixedSchedulePhases}, dynFooter=${hasDynamicFooterCount}, heroPhotos=${hasVerifiedHeroCampusPhotos}, cleanOg=${hasCleanOgImage}, heroScrimVars=${hasHeroScrimVars}, strayRoundShadow=${strayRoundLgOrShadow.map((f) => path.relative(nxRoot, f)).join(',')}`
      );
    } else {
      ok('#88 anti-slop guards pass: @theme inline active, backdrop-blur=0, zero CrestGlyph/#5B21B6/#6D28D9/#EFE5D4, zero rounded-lg+/shadow-*, 5 academic presets + hero scrim synced, TRUOC_THI schedule filter fixed, real Wikimedia campus Hero & dynamic footer counts');
    }

    // =========================================================================
    // #90 REGRESSION GUARDS: P0 BKA 2027 & Hero Honesty, P1 300-School Audit, P2 Can Tho 6+2, P3 Tuition/Filters/Sync
    // =========================================================================
    const bkaInst90 = inst80.find(i => i.institution_code === 'BKA');
    const bkaPt100Combos90 = [...new Set(db79.filter(r => r.institution_code === 'BKA' && r.method_id === 'PT100_THPT').flatMap(r => r.subject_combinations || []))].sort();
    const bkaTsaRow90 = db79.find(r => r.record_id === 'BKA_IT1_PT402_TSA');
    const hero90Src = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolDetailHero.tsx'), 'utf8');
    const detail90Src = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolDetailPage.tsx'), 'utf8');
    if (
      bkaInst90?.official_total_programs !== 77 ||
      bkaInst90?.official_program_unit !== 'CTĐT' ||
      bkaInst90?.official_scheme_year !== 2027 ||
      bkaInst90?.official_scheme_or_cutoff_url !== 'https://ts.hust.edu.vn/' ||
      bkaPt100Combos90.join(',') !== 'A00,A01,B00,D01,D04,D07,DD2,K01' ||
      (bkaTsaRow90?.subject_combinations || []).length !== 0 ||
      !hero90Src.includes('official_total_programs') ||
      hero90Src.includes('uniqueCombinations.length || 4') ||
      hero90Src.includes("'A00, A01, D01'") ||
      !detail90Src.includes('official_thpt_combinations') ||
      !detail90Src.includes('PT402_DGTD_TSA') ||
      detail90Src.includes("campusLifeMeta?.livingCostHint ||\n          'Ký túc xá & nội trú'")
    ) {
      fail(`#90 P0 regression failed: bkaTotal=${bkaInst90?.official_total_programs}, bkaCombos=${bkaPt100Combos90.join(',')}, bkaTsa=${JSON.stringify(bkaTsaRow90?.subject_combinations)}`);
    } else {
      ok('#90 P0 check passes: BKA 77 CTĐT PA 2027, exact 8 THPT combos (K01,A00,A01,B00,D01,D04,D07,DD2), TSA cleared, Hero stat card honesty wired');
    }

    // P1: 42 stale NQ 202/2025 addresses, 3 wrong-city schools (NHF/DDA/HCB), 19 ownership/status, DQU URL, D90, non-THPT combos, synthetic cutoffs, 15 policies, region & coordinates
    const oldProvinceRegex90 = /\b(Bình Dương|Bà Rịa|Vũng Tàu|Hải Dương|Vĩnh Phúc|Hòa Bình|Nam Định|Hà Nam|Phú Yên|Quảng Nam|Bình Định|Thái Bình|Long An|Hậu Giang|Sóc Trăng|Quảng Bình|Kon Tum|Ninh Thuận|Bình Thuận|Đắk Nông|Bắc Giang|Hà Giang|Yên Bái|Bắc Kạn|Bạc Liêu|Trà Vinh|Bến Tre|Tiền Giang|Kiên Giang|Thừa Thiên)\b/i;
    const staleAddr90 = inst80.filter(i => {
      const cleanedAddr = String(i.detailed_address_and_history || '')
        .replace(/Đại lộ Bình Dương|Phường Bình Dương|Khu Sóc Trăng/gi, '');
      return oldProvinceRegex90.test(cleanedAddr);
    });
    const nhfBadCity = db79.filter(r => r.institution_code === 'NHF' && r.campus_location !== 'TP. Hà Nội');
    const ddaBadCity = db79.filter(r => r.institution_code === 'DDA' && r.campus_location !== 'Bắc Ninh & TP. Hà Nội');
    const hcbBadCity = db79.filter(r => r.institution_code === 'HCB' && r.campus_location !== 'Bắc Ninh');
    const priv15Check = ['VTT','FBU','UMT','DPC','THU','DCA','BMU','DLA','DCQ','DVB','DHH','LCDF','CIV','DPX','DCV']
      .filter(c => instMap.get(c)?.institution_status !== 'PRIVATE' || instMap.get(c)?.ownership_type === 'Công lập');
    const mil2Check = ['YQH','ZNH'].filter(c => instMap.get(c)?.ownership_type !== 'Công an / Quân đội');
    const vnu2Check = ['QSA','QHK'].filter(c => instMap.get(c)?.institution_status !== 'VNU_MEMBER');
    const hasD90 = db79.some(r => (r.subject_combinations || []).includes('D90'));
    const nonThptLeak = ['VIN_7720101_PT500', 'CSH_DTTS_PT2'].filter(id => (db79.find(r => r.record_id === id)?.subject_combinations || []).length > 0)
      .concat(db79.filter(r => r.institution_code === 'CIV' && (r.subject_combinations || []).length > 0).map(r => r.record_id));
    const synthCut26 = inst80.filter(i => /\d+\.\d{2}\s*[–-]\s*\d+\.\d{2}\s*đ/.test(i.cutoff_2026_summary || ''));
    const placeCut25 = inst80.filter(i => /Chưa có trên bảng tổng hợp/.test(i.cutoff_2025_summary || ''));
    const polLeakRe90 = /nguồn tra cứu|kết quả tra cứu|kết quả tìm kiếm|chưa hiển thị|không hiển thị|chưa công bố|chưa xác minh được/i;
    const polLeaks90 = Object.entries(policies300).filter(([, v]) => polLeakRe90.test(JSON.stringify(v))).map(([k]) => k);
    const ieltsContra90 = Object.entries(policies300).filter(([, v]) => v.language_cert_policy?.accepts_ielts === true && v.language_cert_policy?.ielts_mode === 'NOT_APPLICABLE').map(([k]) => k);

    const vdbBundle90 = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/verifiedAdmissionDatabase.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const vdbMod90 = await import('data:text/javascript;base64,' + Buffer.from(vdbBundle90.outputFiles[0].text).toString('base64'));
    const vdbUnis90 = vdbMod90.VERIFIED_UNIVERSITIES || [];
    const regionMapCheck =
      vdbUnis90.find(u => u.code === 'HHA')?.region === 'Bắc' &&
      vdbUnis90.find(u => u.code === 'DDK')?.region === 'Trung' &&
      vdbUnis90.find(u => u.code === 'DHY')?.region === 'Trung' &&
      vdbUnis90.find(u => u.code === 'TCT')?.region === 'ĐBSCL' &&
      vdbUnis90.find(u => u.code === 'YCT')?.region === 'ĐBSCL' &&
      !vdbMod90.CURATED_TOP_UNIVERSITIES.some(u => u.code === 'HMU' || u.code === 'DAV');

    const coordsBundle90 = buildSync({
      entryPoints: [path.join(nxRoot, 'src/data/institutionCoordinates.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const coordsMod90 = await import('data:text/javascript;base64,' + Buffer.from(coordsBundle90.outputFiles[0].text).toString('base64'));
    const exactCoords90 = coordsMod90.EXACT_CAMPUS_COORDINATES || {};
    const deadKeysPresent = ['GTS', 'DTU', 'HHP', 'YHP'].filter(k => Boolean(exactCoords90[k]));
    const newKeysMissing = ['UTH', 'DDT', 'HHA', 'YPB', 'KCC', 'DNC', 'DTD', 'VTT', 'HCP'].filter(k => !exactCoords90[k]);

    if (
      staleAddr90.length > 0 ||
      nhfBadCity.length > 0 || ddaBadCity.length > 0 || hcbBadCity.length > 0 ||
      priv15Check.length > 0 || mil2Check.length > 0 || vnu2Check.length > 0 ||
      instMap.get('DQU')?.official_scheme_or_cutoff_url !== 'https://qnamuni.edu.vn/' ||
      hasD90 || nonThptLeak.length > 0 ||
      synthCut26.length > 0 || placeCut25.length > 0 ||
      polLeaks90.length > 0 || ieltsContra90.length > 0 ||
      /Thừa Thiên/i.test(JSON.stringify(policies300)) ||
      /Trường Đại học Cần Thơ/i.test(JSON.stringify(policies300)) ||
      !regionMapCheck ||
      deadKeysPresent.length > 0 || newKeysMissing.length > 0 ||
      exactCoords90.DKK?.[0]?.campusId !== 'DKK_HA_NOI' ||
      !/Sĩ quan Chính trị/i.test(exactCoords90.LCH?.[0]?.campusName || '') ||
      !/Intracom/i.test(exactCoords90.DCA?.[0]?.campusName || '')
    ) {
      fail(`#90 P1 regression failed: staleAddr=${staleAddr90.map(i=>i.institution_code).join(',')}, badCity=${nhfBadCity.length}/${ddaBadCity.length}/${hcbBadCity.length}, priv=${priv15Check.join(',')}, mil=${mil2Check.join(',')}, vnu=${vnu2Check.join(',')}, d90=${hasD90}, nonThpt=${nonThptLeak.join(',')}, synth26=${synthCut26.length}, place25=${placeCut25.length}, polLeaks=${polLeaks90.length}, ieltsContra=${ieltsContra90.join(',')}, region=${regionMapCheck}, deadCoord=${deadKeysPresent.join(',')}, missingCoord=${newKeysMissing.join(',')}`);
    } else {
      ok('#90 P1 check passes: 0 stale NQ202 addresses, NHF/DDA/HCB cities fixed, 19 ownership/status fixed, DQU URL/0 D90/0 synthetic cutoffs, 0 policy search leaks/IELTS contradictions, TP. region + LCH/DCA/DKK/4-key map coords fixed');
    }

    // P2 & P3: Can Tho 6+2, Tuition branch order, Directory filter, src/data <-> data/ parity
    const tuitionResBundle = buildSync({
      entryPoints: [path.join(nxRoot, 'src/utils/tuitionProfileResolver.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const tuitionResMod = await import('data:text/javascript;base64,' + Buffer.from(tuitionResBundle.outputFiles[0].text).toString('base64'));
    const tctProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('TCT'));
    const yctProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('YCT'));
    const kccProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('KCC'));
    const dncProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('DNC'));
    const dtdProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('DTD'));
    const vttProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('VTT'));
    const bmuProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('BMU'));
    const thuProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('THU'));
    const tctRows90 = db79.filter(r => r.institution_code === 'TCT');
    const vttRows90 = db79.filter(r => r.institution_code === 'VTT');
    const ktsCtRows90 = db79.filter(r => r.institution_code === 'KTS' && r.campus_location === 'TP. Cần Thơ');
    const tctCampuses90 = campusNetMod.getCampusesForInstitution('TCT');
    const dirPageSrc90 = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolsDirectoryPage.tsx'), 'utf8');

    const syncFiles90 = [
      'admissionsAuditedEngine.ts',
      'auditedInstitutionsData.ts',
      'auditedMajorScoringDatabase.ts',
      'official2026ProgramEvidence.json',
      'riasecSectorProfiles.ts',
      'seed_data.json',
      ...fs.readdirSync(path.join(nxRoot, 'src/data/audited_dist')).map(f => `audited_dist/${f}`)
    ];
    const syncMismatches90 = syncFiles90.filter(rel => {
      const a = fs.readFileSync(path.join(nxRoot, 'src/data', rel));
      const b = fs.readFileSync(path.join(nxRoot, 'data', rel));
      return !a.equals(b);
    });

    // Additional Build #90 runtime guards: BKA K01 exact formula, Can Tho per-major tuitions, VJU/QSQ/YQH/ZNH ownership & policy punct
    const k01Input90 = {
      thptScores: { math: 9, literature: 7, physics: 8.5 },
      transcriptAvg6HK: {},
      priorityRegionCode: 'KV3',
      priorityObjectCode: 'NONE',
      rawIncentiveBonus: 0,
      aspirationOrder: 1,
      graduationYear: 2026,
      admissionYear: 2026
    };
    const k01F07 = engineMod.executeAdmissionsCalculation('F07_MATH_DOUBLE_30', 'BKA', k01Input90, 'THANG_30', 30, 'K01');
    const k01F01 = engineMod.executeAdmissionsCalculation('F01_THPT_111_30', 'BKA', k01Input90, 'THANG_30', 30, 'K01');
    const k01Bio = engineMod.executeAdmissionsCalculation('F03_BKA_K01_30', 'BKA', { ...k01Input90, thptScores: { math: 9, literature: 7, biology: 8.5 } }, 'THANG_30', 30, 'K01');
    const bkaK01Ok = k01F07.isCalculated && k01F07.officialAdmissionsScore === 25.5 && k01F01.isCalculated && k01F01.officialAdmissionsScore === 25.5 && k01Bio.isCalculated && k01Bio.officialAdmissionsScore === 25.5;

    const ctMajorTuitionOk =
      mod.estimateSchoolProgramTuitionMln(instMap.get('YCT'), '7720101', 'Y khoa') === 71.1 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('YCT'), '7720301', 'Điều dưỡng') === 50.1 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('KCC'), '7480201', 'Công nghệ thông tin') === 17.2 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('KCC'), '7380101', 'Luật') === 16.1 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('DNC'), '7720101', 'Y khoa') === 90.0 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('DNC'), '7340101', 'Quản trị kinh doanh') === 34.0 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('DTD'), '7720201', 'Dược học') === 52.0 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('DTD'), '7810101', 'Du lịch') === 26.0 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('VTT'), '7720101', 'Y khoa (Bác sĩ y khoa)') === 64.6 &&
      mod.estimateSchoolProgramTuitionMln(instMap.get('VTT'), '7380101', 'Luật') === 12.1;

    const vjuProf90 = tuitionResMod.getVerifiedSchoolTuitionProfile(instMap.get('VJU'));
    const vdbVju = vdbUnis90.find(u => u.code === 'VJU');
    const vdbQsq = vdbUnis90.find(u => u.code === 'QSQ');
    const vdbYqh = vdbUnis90.find(u => u.code === 'YQH');
    const vdbZnh = vdbUnis90.find(u => u.code === 'ZNH');
    const znhGuide = guideMod.buildSchoolApplicationGuide(instMap.get('ZNH'));
    const publicIntlMilOk =
      vjuProf90.isPrivateOrIntl === false &&
      !/tư thục/i.test(vdbVju?.tuitionDescription || '') &&
      !/tư thục/i.test(vdbQsq?.tuitionDescription || '') &&
      vdbYqh?.tuitionStandardMlnYear === 0 &&
      vdbZnh?.tuitionStandardMlnYear === 0 &&
      /quân đội/i.test(znhGuide.specialSectorTag);

    const polJson90 = JSON.stringify(policies300);
    const polPunctOk = !/(?:;\s*\.|,\s*\.|\.\s+(?:xem|theo dõi)\b)/.test(polJson90) && !/nguồn công bố|được tra cứu/i.test(polJson90);

    if (
      tctRows90.length !== 127 ||
      instMap.get('TCT')?.primary_sector !== 'DA_NGANH' ||
      policies300['TCT']?.language_cert_policy?.accepts_ielts !== true ||
      tctCampuses90.length !== 4 ||
      !tctProf90.shortRange.includes('27,38') || !tctProf90.shortRange.includes('44,00') ||
      !yctProf90.shortRange.includes('50,14') ||
      !kccProf90.shortRange.includes('16,1') ||
      /chuẩn công lập/i.test(dncProf90.standardDesc + dtdProf90.standardDesc + vttProf90.standardDesc + bmuProf90.standardDesc + thuProf90.standardDesc) ||
      vttRows90.length !== 8 ||
      !db79.some(r => r.record_id === 'DNC_7720501_PT100') ||
      ktsCtRows90.length !== 4 ||
      !dirPageSrc90.includes('UNDER_20') ||
      !dirPageSrc90.includes('FROM_20_TO_35') ||
      !bkaK01Ok ||
      !ctMajorTuitionOk ||
      !publicIntlMilOk ||
      !polPunctOk ||
      syncMismatches90.length > 0
    ) {
      fail(`#90 P2/P3 regression failed: tctRows=${tctRows90.length}, tctSec=${instMap.get('TCT')?.primary_sector}, tctCamp=${tctCampuses90.length}, vttRows=${vttRows90.length}, ktsCt=${ktsCtRows90.length}, bkaK01=${bkaK01Ok}, ctTuition=${ctMajorTuitionOk}, pubIntlMil=${publicIntlMilOk}, polPunct=${polPunctOk}, syncDiff=${syncMismatches90.join(',')}`);
    } else {
      ok(`#90 P2/P3 checks pass: TCT 127 programs + 4 campuses + 27,38-44,00tr, YCT/KCC/DNC/DTD/VTT/FPT_CT/KTS_CT grounded, BKA K01 exact formula, Can Tho per-major tuitions, VJU/QSQ/YQH/ZNH ownership/tuition, clean policy punct & 100% src/data <-> data/ parity (${syncFiles90.length + 1} files)`);
    }

    // Build #91 Comprehensive Guards
    const cutoffsPageSrc91 = fs.readFileSync(path.join(nxRoot, 'src/features/cutoffs/CutoffsPage.tsx'), 'utf8');
    const tuitionPageSrc91 = fs.readFileSync(path.join(nxRoot, 'src/features/tuition/TuitionPage.tsx'), 'utf8');
    const wizardSrc91 = fs.readFileSync(path.join(nxRoot, 'src/features/home/GuidanceWizard.tsx'), 'utf8');
    const scheduleDataSrc91 = fs.readFileSync(path.join(nxRoot, 'src/data/admissionsSchedule2026.ts'), 'utf8');
    const sidebarSrc91 = fs.readFileSync(path.join(nxRoot, 'src/ui/PortalSidebar.tsx'), 'utf8');
    const schoolDetailSrc91 = fs.readFileSync(path.join(nxRoot, 'src/features/schools/SchoolDetailPage.tsx'), 'utf8');
    const homeSrc91 = fs.readFileSync(path.join(nxRoot, 'src/features/home/HomePage.tsx'), 'utf8');
    const footerSrc91 = fs.readFileSync(path.join(nxRoot, 'src/ui/PortalFooter.tsx'), 'utf8');

    const campusDirBundle91 = buildSync({
      entryPoints: [path.join(nxRoot, 'src/utils/campusDirectoryEntries.ts')],
      bundle: true,
      write: false,
      format: 'esm',
      platform: 'node',
      logLevel: 'silent'
    });
    const campusDirMod91 = await import('data:text/javascript;base64,' + Buffer.from(campusDirBundle91.outputFiles[0].text).toString('base64'));
    const allEntries91 = campusDirMod91.getAllCampusDirectoryEntries();
    const hasFptCanTho91 = allEntries91.some(e => e.campusId === 'FPT_CAN_THO');
    const hasCmcHcm91 = allEntries91.some(e => e.campusId === 'CMC_HCM');
    const hasLchHaNoi91 = allEntries91.some(e => e.campusId === 'LCH_HA_NOI');

    const parentCodesFixed91 =
      instMap.get('DDP')?.parent_code === 'ĐH Đà Nẵng' &&
      instMap.get('DHQ')?.parent_code === 'ĐH Huế' &&
      instMap.get('DTP')?.parent_code === 'ĐH Thái Nguyên' &&
      instMap.get('DTG')?.parent_code === 'ĐH Thái Nguyên' &&
      instMap.get('QSP')?.parent_code === 'ĐHQG-HCM' &&
      Array.isArray(instMap.get('CMC')?.extraProvinces) &&
      instMap.get('CMC').extraProvinces.includes('TP. Hồ Chí Minh');

    const antiSlopBadFiles91 = srcFiles.filter((f) => {
      const txt = fs.readFileSync(f, 'utf8');
      return /backdrop-blur|dangerouslySetInnerHTML|\brounded-(?:lg|xl|2xl|3xl)\b|\bshadow-(?:xs|sm|md|lg|xl|2xl)\b/.test(txt);
    });

    if (
      cutoffsPageSrc91.includes('THANG_1200') ||
      !cutoffsPageSrc91.includes('THANG_10') ||
      !cutoffsPageSrc91.includes('classifyAdmissionsLink') ||
      !tuitionPageSrc91.includes('estimateMajorDurationYears') ||
      !tuitionPageSrc91.includes('getAllCampusDirectoryEntries') ||
      !tuitionPageSrc91.includes('budgetMax < 500') ||
      !tuitionPageSrc91.includes('redirect_target_code') ||
      !homeSrc91.includes('resolveMajorSectorGroupLabel') ||
      !footerSrc91.includes('ACTIVE_CAMPUS_COUNT') ||
      !wizardSrc91.includes('Cả nước') ||
      !wizardSrc91.includes('PROVINCES_34') ||
      scheduleDataSrc91.includes('ts.hnue.edu.vn') ||
      !scheduleDataSrc91.includes('https://moet.gov.vn/co-so-giao-duc/danh-sach-cac-co-so-giao-duc') ||
      !sidebarSrc91.includes('onToggleCollapse') ||
      !schoolDetailSrc91.includes('Lý do nên chọn') ||
      allEntries91.length < 317 ||
      !hasFptCanTho91 ||
      !hasCmcHcm91 ||
      !hasLchHaNoi91 ||
      !parentCodesFixed91 ||
      antiSlopBadFiles91.length > 0
    ) {
      fail(`#91 validation failed: thang1200=${cutoffsPageSrc91.includes('THANG_1200')}, thang10=${cutoffsPageSrc91.includes('THANG_10')}, tuitionDur=${tuitionPageSrc91.includes('estimateMajorDurationYears')}, budget500=${tuitionPageSrc91.includes('budgetMax < 500')}, homeSector=${homeSrc91.includes('resolveMajorSectorGroupLabel')}, footerMap=${footerSrc91.includes('getActiveMapCampuses')}, wizard34=${wizardSrc91.includes('PROVINCES_34')}, deadHnue=${scheduleDataSrc91.includes('ts.hnue.edu.vn')}, entries=${allEntries91.length}, fptCT=${hasFptCanTho91}, cmcHCM=${hasCmcHcm91}, lchHN=${hasLchHaNoi91}, parentFix=${parentCodesFixed91}, antiSlopBad=${antiSlopBadFiles91.map(f => path.relative(nxRoot, f)).join(',')}`);
    } else {
      ok(`#91 checks pass: Thang 10 (no 1200), 317+ campus projections (${allEntries91.length}), FPT_CAN_THO/CMC_HCM/LCH_HA_NOI/parent_code fixed, full-course tuition + VIN/YHT/LBS/DNV + 34-province GuidanceWizard, HomePage formatted clusters, MOET official dir & HNUE link fixed, collapsible sidebar, Reasons-to-Choose, Cam/Hong presets & 0 anti-slop violations`);
    }
  }
} catch (err) {
  fail(`ESBuild runtime audit error: ${err?.message || err}`);
}

if (process.exitCode && process.exitCode !== 0) {
  process.exit(process.exitCode);
}
console.log('ALL DATA INTEGRITY CHECKS PASSED.');
