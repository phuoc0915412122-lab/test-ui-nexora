import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nxRoot = path.resolve(__dirname, '..');
const esbuildPath = [
  path.join(nxRoot, 'node_modules/esbuild/lib/main.js'),
  path.join(nxRoot, 'node_modules/.pnpm/node_modules/esbuild/lib/main.js'),
].find((p) => fs.existsSync(p));
if (!esbuildPath) throw new Error('Could not locate esbuild');
const { buildSync } = await import('file://' + esbuildPath.replace(/\\/g, '/'));

async function loadTsModule(relPath) {
  const res = buildSync({
    entryPoints: [path.join(nxRoot, relPath)],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    logLevel: 'silent',
  });
  return import('data:text/javascript;base64,' + Buffer.from(res.outputFiles[0].text).toString('base64'));
}

const retriever = await loadTsModule('src/services/knowledgeRetriever.ts');
const searchEngine = await loadTsModule('src/services/unifiedSearchEngine.ts');
const gemini = await loadTsModule('src/services/geminiService.ts');
const verifiedDb = await loadTsModule('src/data/verifiedAdmissionDatabase.ts');

// 1. "Mình giỏi Tiếng Anh và Toán" must NOT hijack to Học viện An ninh nhân dân (ANH)
{
  const ctx = retriever.retrieveRelevantWebData('Mình giỏi Tiếng Anh và Toán');
  assert.ok(!ctx.includes('[ANH]'), `False [ANH] match inside English query:\n${ctx}`);
  assert.ok(!ctx.includes('undefined'), `Undefined field leaked into context:\n${ctx}`);
  console.log('PASS 1: "Tiếng Anh và Toán" avoids false [ANH] match & zero undefined');
}

// 2. CNTT A00 27đ returns IT/CS records without Law/Music bleed
{
  const ctx = retriever.retrieveRelevantWebData('Tôi học ngành CNTT tổ hợp A00 dự kiến 27 điểm');
  assert.ok(/Khoa học máy tính|Công nghệ thông tin|Trí tuệ nhân tạo/i.test(ctx), `Missing IT/CS records:\n${ctx}`);
  assert.ok(!/Luật kinh tế|Thanh nhạc/i.test(ctx), `Off-major leak in IT/CS context:\n${ctx}`);
  const reply = gemini.buildSmartAdvisorReply('Tôi học ngành CNTT tổ hợp A00 dự kiến 27 điểm');
  assert.ok(/A00/i.test(reply) && !reply.includes('📌 **[HỒ SƠ ĐÃ LƯU]**'), `Bad fallback reply:\n${reply}`);
  console.log('PASS 2: CNTT A00 27đ grounded cleanly without Law/Music bleed or redundant dossier');
}

// 3. Luật kinh tế C00 26đ returns Law/Social schools, NOT BKA
{
  const reply = gemini.buildSmartAdvisorReply('Luật kinh tế khối C00 26 điểm');
  assert.ok(/Luật|LPH|LPS|QHL|UHL/i.test(reply), `Expected Law schools in C00 26đ reply:\n${reply}`);
  assert.ok(!/\[BKA:/i.test(reply), `BKA leaked into Law C00 reply:\n${reply}`);
  console.log('PASS 3: Luật kinh tế C00 26đ stays scoped to Law schools (zero BKA bleed)');
}

// 4. Tổ hợp CA2 returns active Police academies & 5 screening rounds, NOT CT cũ 2006 or 0 schools
{
  const ca2Search = searchEngine.searchCombinations({ searchQuery: 'CA2' }).find((x) => x.combo.code === 'CA2');
  assert.ok(ca2Search, 'CA2 missing from searchCombinations');
  assert.equal(ca2Search.combo.isLegacy2006, false, 'CA2 must NOT be marked isLegacy2006');
  assert.ok(ca2Search.matchingSchoolsCount >= 6, `Expected CA2 matchingSchoolsCount >= 6, got ${ca2Search.matchingSchoolsCount}`);
  const ca2Reply = gemini.buildSmartAdvisorReply('Tư vấn tổ hợp CA2');
  assert.ok(/CA2/i.test(ca2Reply) && /5 vòng sơ tuyển/i.test(ca2Reply), `CA2 reply missing 5 screening rounds:\n${ca2Reply}`);
  console.log(`PASS 4: CA2 active (${ca2Search.matchingSchoolsCount} Police schools) & 5 screening rounds returned`);
}

// 5. Y khoa B00 28đ returns Medical schools
{
  const medReply = gemini.buildSmartAdvisorReply('Y khoa khối B00 28 điểm');
  assert.ok(/Y khoa|YHB|YDS|YCT|DKH/i.test(medReply), `Expected Medical schools for B00 28đ:\n${medReply}`);
  console.log('PASS 5: Y khoa B00 28đ returns verified Medical schools');
}

// 6. Location-filtered combination counts match only that location (never nationwide total)
{
  const allA00 = searchEngine.searchCombinations({ searchQuery: 'A00' }).find((x) => x.combo.code === 'A00');
  const hanoiA00 = searchEngine.searchCombinations({ searchQuery: 'A00', location: 'Hà Nội' }).find((x) => x.combo.code === 'A00');
  assert.ok(allA00 && hanoiA00, 'Expected A00 results for nationwide and Hà Nội');
  assert.ok(hanoiA00.matchingSchoolsCount < allA00.matchingSchoolsCount, `Hà Nội A00 (${hanoiA00.matchingSchoolsCount}) must be strictly < all A00 (${allA00.matchingSchoolsCount})`);
  assert.ok(hanoiA00.sampleSchools.every((s) => s.city.includes('Hà Nội')), 'Sample schools under Hà Nội filter must be in Hà Nội');
  console.log(`PASS 6: Location-scoped school count accurate (Hà Nội A00 = ${hanoiA00.matchingSchoolsCount} vs Toàn quốc = ${allA00.matchingSchoolsCount})`);
}

// 7. Zero-school combinations NEVER display fabricated numeric score ranges (e.g., 18.0 - 26.2)
{
  const allCombos = searchEngine.searchCombinations({});
  const zeroWithNumericRange = allCombos.filter(
    (c) => c.matchingSchoolsCount === 0 && /\d{2}\.\d/.test(c.benchmarkRange) && !/2006/.test(c.benchmarkRange)
  );
  assert.equal(
    zeroWithNumericRange.length,
    0,
    `Combos with 0 schools still show numeric benchmarkRange: ${zeroWithNumericRange.map((x) => `${x.combo.code}:${x.benchmarkRange}`).join(', ')}`
  );
  console.log('PASS 7: Zero 0-school combos show fabricated numeric cutoff ranges');
}

// 8. Scientifically separated CT cũ 2006 (KHTN/KHXH only) vs GDPT 2018 GDKT&PL transitions (C14, C19, D66, A08, A09)
{
  const map = new Map(verifiedDb.VERIFIED_COMBINATIONS_219.map((c) => [c.code, c]));
  for (const gdcdCode of ['A08', 'A09', 'A10', 'A11', 'B04', 'C14', 'C19', 'C20', 'D66', 'D84']) {
    const item = map.get(gdcdCode);
    assert.ok(item, `Missing ${gdcdCode}`);
    assert.equal(item.isLegacy2006, false, `${gdcdCode} must have isLegacy2006=false`);
    assert.ok(item.gdpt2018Transition?.newSubject === 'GDKT&PL', `${gdcdCode} missing gdpt2018Transition`);
  }
  for (const legacyCode of ['A16', 'D78', 'D90', 'D96', 'A12', 'C15']) {
    const item = map.get(legacyCode);
    assert.ok(item, `Missing ${legacyCode}`);
    assert.equal(item.isLegacy2006, true, `${legacyCode} (KHTN/KHXH) must stay isLegacy2006=true`);
  }
  console.log('PASS 8: GDCD->GDKT&PL transitions (isLegacy2006=false) and KHTN/KHXH legacy 2006 combos (isLegacy2006=true) verified');
}

// 9. #84 Expanded 350-combo catalog retrieval: D08, X74, Y01, Q00, DH2, unique CA3/CA4
{
  const ca3Rows = verifiedDb.VERIFIED_COMBINATIONS_219.filter((c) => c.code === 'CA3');
  const ca4Rows = verifiedDb.VERIFIED_COMBINATIONS_219.filter((c) => c.code === 'CA4');
  assert.equal(ca3Rows.length, 1, `Expected unique CA3, got ${ca3Rows.length}`);
  assert.equal(ca4Rows.length, 1, `Expected unique CA4, got ${ca4Rows.length}`);
  assert.equal(ca3Rows[0].isLegacy2006, false, 'CA3 must be active');
  assert.equal(ca4Rows[0].isLegacy2006, false, 'CA4 must be active');

  for (const [code, expectedSub] of [
    ['D08', 'Sinh học'],
    ['X74', 'Địa lý'],
    ['Y01', 'Tiếng Nhật'],
    ['Q00', 'HSA'],
    ['DH2', 'Tiếng Hàn'],
  ]) {
    const found = searchEngine.searchCombinations({ searchQuery: code }).find((x) => x.combo.code === code);
    assert.ok(found, `${code} missing from searchCombinations`);
    assert.ok(
      found.combo.subjects.some((s) => s.includes(expectedSub)) || found.combo.name.includes(expectedSub),
      `${code} expected "${expectedSub}", got ${JSON.stringify(found.combo.subjects)}`
    );
    const ctx = retriever.retrieveRelevantWebData(`Cho mình thông tin tổ hợp ${code}`);
    assert.ok(ctx.includes(`Tổ hợp ${code}:`), `knowledgeRetriever failed to extract ${code}:\n${ctx}`);
  }
  console.log('PASS 9: D08, X74 (Địa lý), Y01 (Tiếng Nhật), Q00 (HSA), DH2 & unique CA3/CA4 retrieved cleanly');
}

console.log('ALL COPILOT & COMBO SELF-TESTS PASSED.');
