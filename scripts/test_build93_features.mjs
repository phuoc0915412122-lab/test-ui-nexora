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
const catalogMod = await loadTs('src/services/careerCatalog.ts');
const fmtMod = await loadTs('src/utils/admissionsFormatters.ts');
const searchMod = await loadTs('src/services/unifiedSearchEngine.ts');
const histMod = await loadTs('src/data/historicalCutoffs3Years.ts');
const instMod = await loadTs('src/data/auditedInstitutionsData.ts');
const scoringMod = await loadTs('src/data/auditedMajorScoringDatabase.ts');
const netMod = await loadTs('src/data/campusNetworkCatalog.ts');

// 1. Acronym search "CTU" -> returns all 4 Cần Thơ University zones first, ahead of ICTU/DTC
{
  const ctuHits = dirMod.filterCampusDirectoryEntries({ searchQuery: 'CTU' });
  assert.ok(ctuHits.length >= 4, `Expected >=4 hits for CTU, got ${ctuHits.length}`);
  const firstFour = ctuHits.slice(0, 4);
  for (const entry of firstFour) {
    assert.equal(entry.institutionCode, 'TCT', `Expected top 4 CTU hits to be TCT zones, got ${entry.institutionCode}`);
  }
  const zoneIds = firstFour.map((e) => e.campusId);
  for (const expectedId of ['TCT_KHU_2', 'TCT_KHU_1', 'TCT_HOA_AN', 'TCT_SOC_TRANG']) {
    assert.ok(zoneIds.includes(expectedId), `Missing expected CTU campus zone ${expectedId}`);
  }

  for (const [acronym, expectedCode] of [
    ['HUST', 'BKA'],
    ['NEU', 'KHA'],
    ['FTU', 'NTH'],
    ['UEH', 'KSA'],
  ]) {
    const hits = dirMod.filterCampusDirectoryEntries({ searchQuery: acronym });
    assert.ok(hits.length > 0 && hits[0].institutionCode === expectedCode, `Expected ${acronym} top hit -> ${expectedCode}, got ${hits[0]?.institutionCode}`);
  }

  // UEH must return exactly 2 non-duplicated entries (KSA_HCM + KSV, no KSA_VINH_LONG duplicate)
  const uehHits = dirMod.filterCampusDirectoryEntries({ searchQuery: 'UEH' });
  assert.equal(uehHits.length, 2, `Expected exactly 2 UEH entries, got ${uehHits.length}`);
  assert.ok(uehHits.some((e) => e.entryKey === 'KSA_HCM') && uehHits.some((e) => e.entryKey === 'KSV'), 'Expected KSA_HCM & KSV without duplicate KSA_VINH_LONG');
  assert.equal(dirMod.ACTIVE_PRIMARY_INSTITUTION_COUNT, 274, `Expected 274 primary institutions, got ${dirMod.ACTIVE_PRIMARY_INSTITUTION_COUNT}`);
  assert.equal(dirMod.ACTIVE_CAMPUS_COUNT, 318, `Expected 318 active campuses, got ${dirMod.ACTIVE_CAMPUS_COUNT}`);

  // Check zero remaining "ĐH" abbreviations in MULTI_CAMPUS_NETWORK_CATALOG displayName strings
  const allNetEntries = Object.values(netMod.MULTI_CAMPUS_NETWORK_CATALOG).flat();
  const dhAbbrev = allNetEntries.find((c) => /\bĐH\b/.test(c.displayName));
  assert.equal(dhAbbrev, undefined, `Unexpected ĐH abbreviation in displayName: ${dhAbbrev?.displayName}`);
  console.log('PASS 1: Acronyms (CTU, HUST, NEU, FTU, UEH deduplicated), 274/318 counts, all 4 CTU zones, and spelled-out names verified');
}

// 2. Nông nghiệp & Môi trường sector classification & friendly label
{
  assert.equal(fmtMod.formatSectorName('NONG_NGHIEP_MOI_TRUONG'), 'Nông nghiệp & Môi trường');
  const envMajors = catalogMod.CAREER_CATALOG.filter((m) => m.sector === 'NONG_NGHIEP_MOI_TRUONG');
  assert.ok(envMajors.length >= 40, `Expected >=40 env/agri majors, got ${envMajors.length}`);
  const falsePositive = envMajors.find((m) => /biên đạo|ngân hàng trung ương|ngôn ngữ trung/i.test(m.name));
  assert.equal(falsePositive, undefined, `Unexpected false positive in NONG_NGHIEP_MOI_TRUONG: ${falsePositive?.name}`);
  console.log(`PASS 2: NONG_NGHIEP_MOI_TRUONG sector verified with ${envMajors.length} majors and zero false positives`);
}

// 3. Zero-match combinations sorted strictly to bottom, legacy2006 last, scheme-only combos rescued
{
  const combos = searchMod.searchCombinations({ query: '', sortBy: 'popular' });
  assert.equal(combos.length, 350, `Expected 350 combos, got ${combos.length}`);
  let seenZero = false;
  let seenLegacy = false;
  for (const c of combos) {
    const isZero = c.matchingSchoolsCount === 0 && c.matchingMajorsCount === 0;
    if (isZero) {
      seenZero = true;
      if (c.combo.isLegacy2006) seenLegacy = true;
      else assert.equal(seenLegacy, false, `Active 0-match combo ${c.combo.code} should precede legacy 2006 combo`);
    } else {
      assert.equal(seenZero, false, `Active combo ${c.combo.code} appeared after zero-match combo`);
    }
  }
  const c06 = combos.find((c) => c.combo.code === 'C06');
  assert.ok(c06 && c06.matchingSchoolsCount > 0, `Expected C06 from 02_institutions to have >0 schools`);
  console.log('PASS 3: Zero-match & Chương trình 2006 combinations sorted strictly to bottom; scheme-only combos merged');
}

// 4. 3-year cutoffs honesty & QST/QSC separation
{
  const qst = instMod.getAuditedInstitution('QST');
  const qstRec = scoringMod.AUDITED_MAJOR_METHOD_SCORING_DB.find((r) => r.institution_code === 'QST');
  assert.ok(qst && qstRec, 'Expected QST institution & sample record');
  const qstCutoffs = histMod.resolveThreeYearCutoffs(qstRec, qst);
  assert.ok(qstCutoffs.year2026.display.length > 0);
  assert.ok(qstCutoffs.year2025.display.length > 0);
  assert.ok(qstCutoffs.year2024.display.length > 0);

  const bka = instMod.getAuditedInstitution('BKA');
  const bkaIt1 = scoringMod.AUDITED_MAJOR_METHOD_SCORING_DB.find(
    (r) => r.institution_code === 'BKA' && /IT1/i.test(r.audited_major_name)
  );
  assert.ok(bka && bkaIt1, 'Expected BKA IT1 record');
  const bkaCutoffs = histMod.resolveThreeYearCutoffs(bkaIt1, bka);
  assert.equal(bkaCutoffs.year2024.kind, 'exact');
  assert.equal(bkaCutoffs.year2024.isLatest, false);
  assert.equal(bkaCutoffs.year2025.kind, 'exact');
  assert.equal(bkaCutoffs.year2025.isLatest, false);
  assert.equal(bkaCutoffs.year2026.kind, 'exact');
  assert.equal(bkaCutoffs.year2026.isLatest, true);

  const bkaChE20 = scoringMod.AUDITED_MAJOR_METHOD_SCORING_DB.find(
    (r) => r.institution_code === 'BKA' && /CH-E20/i.test(r.audited_major_name)
  );
  assert.ok(bkaChE20, 'Expected BKA CH-E20 record');
  const chE20Cutoffs = histMod.resolveThreeYearCutoffs(bkaChE20, bka);
  assert.equal(chE20Cutoffs.year2024.display, '—');
  assert.equal(chE20Cutoffs.year2024.isLatest, false);
  assert.equal(chE20Cutoffs.year2025.display, '—');
  assert.equal(chE20Cutoffs.year2025.isLatest, false);
  assert.equal(chE20Cutoffs.year2026.kind, 'exact');
  assert.equal(chE20Cutoffs.year2026.isLatest, true);
  console.log(`PASS 4: 3-year cutoffs & bold-latest verified (BKA IT1: 2024=${bkaCutoffs.year2024.display}, 2025=${bkaCutoffs.year2025.display}, 2026=${bkaCutoffs.year2026.display}; CH-E20: 2024=${chE20Cutoffs.year2024.display}, 2025=${chE20Cutoffs.year2025.display}, 2026=${chE20Cutoffs.year2026.display})`);
}
