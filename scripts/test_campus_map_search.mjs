import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nxRoot = path.resolve(__dirname, '..');

function findEsbuildMain() {
  const candidates = [
    path.join(nxRoot, 'node_modules/esbuild/lib/main.js'),
    path.join(nxRoot, 'node_modules/.pnpm/node_modules/esbuild/lib/main.js'),
  ];
  const direct = candidates.find((p) => fs.existsSync(p));
  if (direct) return direct;

  for (const store of ['.deno', '.pnpm']) {
    const storeDir = path.join(nxRoot, 'node_modules', store);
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

const coordsMod = await loadTsModule('src/data/institutionCoordinates.ts');
const boundaryMod = await loadTsModule('src/data/vietnamBoundaryGeoJson.ts');
const searchMod = await loadTsModule('src/services/campusMapSearchService.ts');
const auditedMod = await loadTsModule('src/data/auditedInstitutionsData.ts');

// 1. Coverage check: all 300 audited institutions must have valid coordinates inside Vietnam bounds
{
  const allCampuses = coordsMod.getAllInstitutionCampuses();
  const activeCampuses = coordsMod.getActiveMapCampuses();
  const auditedCodes = new Set(auditedMod.AUDITED_INSTITUTIONS_300.map((inst) => inst.institution_code));
  const coveredCodes = new Set(allCampuses.map((c) => c.institutionCode));

  assert.equal(auditedCodes.size, 300, `Expected 300 audited institutions, got ${auditedCodes.size}`);
  for (const code of auditedCodes) {
    assert.ok(coveredCodes.has(code), `Missing campus coordinate entry for institution ${code}`);
  }
  assert.ok(activeCampuses.length >= 300, `Expected >= 300 active campuses, got ${activeCampuses.length}`);

  for (const campus of activeCampuses) {
    assert.ok(
      Number.isFinite(campus.lat) && campus.lat >= 8 && campus.lat <= 24,
      `Invalid latitude for ${campus.campusId}: ${campus.lat}`,
    );
    assert.ok(
      Number.isFinite(campus.lng) && campus.lng >= 102 && campus.lng <= 118,
      `Invalid longitude for ${campus.campusId}: ${campus.lng}`,
    );
    assert.ok(
      campus.precision === 'exact' || campus.precision === 'district_fallback',
      `Invalid precision for ${campus.campusId}: ${campus.precision}`,
    );
  }
  console.log(`PASS 1: All 300 audited institutions & ${activeCampuses.length} campuses valid within Vietnam bounds`);
}

// 2. Case 1A: Multi-campus + province -> exact branch ("Vị trí ĐH FPT Cần Thơ")
{
  const res = await searchMod.resolveCampusMapSearch('Vị trí ĐH FPT Cần Thơ', { skipAI: true });
  assert.equal(res.status, 'success');
  assert.equal(res.intent, 'specific_school');
  assert.equal(res.camera.type, 'flyTo');
  assert.equal(res.camera.zoom, 15);
  assert.ok(res.items.some((item) => item.campusId === 'FPT_CAN_THO'), 'Expected FPT_CAN_THO');
  assert.ok(
    !res.items.some((item) => item.campusId === 'FPT_HA_NOI'),
    'Must not include FPT_HA_NOI when querying Cần Thơ',
  );
  const fptCanTho = res.items.find((item) => item.campusId === 'FPT_CAN_THO');
  assert.equal(fptCanTho.province, 'TP. Cần Thơ');
  assert.ok(Math.abs(fptCanTho.lat - 10.01) < 0.05 && Math.abs(fptCanTho.lng - 105.73) < 0.05);
  console.log('PASS 2: Multi-campus "Vị trí ĐH FPT Cần Thơ" picks FPT_CAN_THO + flyTo(15)');
}

// 3. Case 1B: Specific flagship ("ĐH Bách khoa Hà Nội nằm ở đâu")
{
  const res = await searchMod.resolveCampusMapSearch('ĐH Bách khoa Hà Nội nằm ở đâu', { skipAI: true });
  assert.equal(res.status, 'success');
  assert.equal(res.intent, 'specific_school');
  assert.equal(res.camera.type, 'flyTo');
  assert.ok(
    res.items.some((item) => item.institutionCode === 'BKA' && item.province === 'TP. Hà Nội' && item.precision === 'exact'),
    'Expected exact BKA campus in TP. Hà Nội',
  );
  console.log('PASS 3: Flagship "ĐH Bách khoa Hà Nội nằm ở đâu" returns exact BKA + flyTo');
}

// 4. Case 1C: Location only ("Tìm trường ở Cần Thơ")
{
  const res = await searchMod.resolveCampusMapSearch('Tìm trường ở Cần Thơ', { skipAI: true });
  assert.equal(res.status, 'success');
  assert.equal(res.intent, 'location_only');
  assert.equal(res.camera.type, 'fitBounds');
  assert.ok(res.items.length >= 4, `Expected >= 4 Cần Thơ campuses, got ${res.items.length}`);
  assert.ok(res.items.every((item) => item.province === 'TP. Cần Thơ'), 'Every item must be in TP. Cần Thơ');
  const codes = new Set(res.items.map((item) => item.institutionCode));
  const ids = new Set(res.items.map((item) => item.campusId));
  for (const requiredCode of ['TCT', 'YCT', 'FPT']) {
    assert.ok(codes.has(requiredCode), `Expected ${requiredCode} in Cần Thơ results`);
  }
  assert.ok(ids.has('FPT_CAN_THO') && ids.has('KTS_CAN_THO'), 'Expected FPT_CAN_THO & KTS_CAN_THO');
  console.log(`PASS 4: Location-only "Tìm trường ở Cần Thơ" returns ${res.items.length} Cần Thơ campuses + fitBounds`);
}

// 5. Case 2: Major only ("Các trường đào tạo Y khoa" & "Ngành Trí tuệ nhân tạo") -> full Vietnam overview
{
  for (const query of ['Các trường đào tạo Y khoa', 'Ngành Trí tuệ nhân tạo']) {
    const res = await searchMod.resolveCampusMapSearch(query, { skipAI: true });
    assert.equal(res.status, 'success', `Expected success for "${query}"`);
    assert.equal(res.intent, 'major_only', `Expected major_only for "${query}", got ${res.intent}`);
    assert.equal(res.camera.type, 'vietnamOverview');
    assert.deepEqual(res.camera.center, [16.047, 108.206]);
    assert.equal(res.camera.zoom, 5.5);
    const regions = new Set(res.items.map((item) => item.region));
    assert.ok(regions.size >= 2, `Expected nationwide multi-region spread for "${query}", got ${[...regions].join(', ')}`);
  }
  console.log('PASS 5: Major-only queries preserve Vietnam overview (zoom 5.5) with national spread');
}

// 6. Case 3A: Location + Major ("Trường CNTT ở Đà Nẵng") -> exact Da Nang intersection (not false DDH specific_school)
{
  const res = await searchMod.resolveCampusMapSearch('Trường CNTT ở Đà Nẵng', { skipAI: true });
  assert.equal(res.status, 'success');
  assert.equal(res.intent, 'location_and_major');
  assert.ok(res.camera.type === 'fitBounds' || res.camera.type === 'flyTo');
  assert.ok(res.items.length >= 2, `Expected >= 2 IT campuses in Đà Nẵng, got ${res.items.length}`);
  assert.ok(res.items.every((item) => item.province === 'TP. Đà Nẵng'), 'Every item must be in TP. Đà Nẵng');
  const ids = new Set(res.items.map((item) => item.campusId));
  assert.ok(ids.has('DDK_MAIN') || res.items.some((item) => item.institutionCode === 'DDK'), 'Expected DDK');
  assert.ok(ids.has('FPT_DA_NANG'), 'Expected FPT_DA_NANG');
  console.log(`PASS 6: "Trường CNTT ở Đà Nẵng" returns ${res.items.length} Đà Nẵng IT campuses (zero false DDH hijack)`);
}

// 7. Case 3B: Region + Sector ("Các trường Công an khu vực phía Nam")
{
  const res = await searchMod.resolveCampusMapSearch('Các trường Công an khu vực phía Nam', { skipAI: true });
  assert.equal(res.status, 'success');
  assert.equal(res.intent, 'location_and_major');
  const codes = new Set(res.items.map((item) => item.institutionCode));
  assert.ok(codes.has('ANS') && codes.has('CSS') && codes.has('PCS'), 'Expected Southern Police schools ANS/CSS/PCS');
  assert.ok(!codes.has('CSH') && !codes.has('ANH'), 'Must exclude Hà Nội Police schools CSH/ANH');
  assert.ok(res.items.every((item) => item.region === 'NAM'), 'Every item must be in NAM region');
  console.log(`PASS 7: "Các trường Công an khu vực phía Nam" scopes strictly to ${[...codes].join(', ')}`);
}

// 8. Edge case: Empty local intersection ("Ngành Sư phạm Âm nhạc ở An Giang") -> status 'empty' + nationwideCount > 0
{
  const res = await searchMod.resolveCampusMapSearch('Ngành Sư phạm Âm nhạc ở An Giang', { skipAI: true });
  assert.equal(res.status, 'empty');
  assert.equal(res.items.length, 0);
  assert.ok(typeof res.nationwideCount === 'number' && res.nationwideCount > 0, 'Expected nationwideCount > 0');
  assert.ok(res.emptyReason && res.emptyReason.length > 10, 'Expected descriptive emptyReason');
  console.log(`PASS 8: Empty intersection reports nationwideCount=${res.nationwideCount} with clear emptyReason`);
}

// 9. #83 Deduplication check: zero duplicate pins between NTH_HCM/NTS and YHB_THANH_HOA/YHT
{
  const allPins = coordsMod.getActiveMapCampuses();
  const ids = new Set(allPins.map((p) => p.campusId));
  const codes = allPins.map((p) => p.institutionCode);
  assert.equal(ids.size, allPins.length, 'All campusId entries must be strictly unique');
  assert.ok(!(ids.has('NTH_HCM') && codes.includes('NTS')), 'Must not have both NTH_HCM and NTS duplicate pins');
  assert.ok(!(ids.has('YHB_THANH_HOA') && codes.includes('YHT')), 'Must not have both YHB_THANH_HOA and YHT duplicate pins');
  assert.ok(ids.has('FPT_HA_NOI') && ids.has('FPT_CAN_THO') && ids.has('FPT_HCM'), 'FPT multi-campus pins must remain distinct');
  console.log(`PASS 9: Zero duplicate NTS/NTH_HCM or YHT/YHB_THANH_HOA pins across ${allPins.length} map pins`);
}

// 10. #85 Vietnam-only boundary mask check (314 campuses inside, foreign capitals masked, Hoàng Sa & Trường Sa present)
{
  const allPins = coordsMod.getActiveMapCampuses();
  const outsideCampuses = allPins.filter((c) => !boundaryMod.isPointInsideVietnamBoundary(c.lat, c.lng));
  assert.equal(outsideCampuses.length, 0, `Expected all campuses inside Vietnam mask holes, outside: ${outsideCampuses.map((c) => c.campusId).join(',')}`);

  const foreignCities = [
    ['Vientiane', 17.9757, 102.6331],
    ['Phnom Penh', 11.5564, 104.9282],
    ['Bangkok', 13.7563, 100.5018],
    ['Nanning', 22.817, 108.3665],
  ];
  for (const [name, lat, lng] of foreignCities) {
    assert.equal(boundaryMod.isPointInsideVietnamBoundary(lat, lng), false, `${name} must be masked outside Vietnam`);
  }

  const islandNames = boundaryMod.VIETNAM_MAJOR_ISLANDS.map((i) => i.name);
  assert.ok(islandNames.some((n) => n.includes('Hoàng Sa')), 'Must include Quần đảo Hoàng Sa label');
  assert.ok(islandNames.some((n) => n.includes('Trường Sa')), 'Must include Quần đảo Trường Sa label');
  assert.ok(boundaryMod.isPointInsideVietnamBoundary(16.535, 111.61), 'Hoàng Sa hole must remain visible');
  assert.ok(boundaryMod.isPointInsideVietnamBoundary(8.645, 111.919), 'Trường Sa hole must remain visible');

  const mapSrc = fs.readFileSync(path.join(nxRoot, 'src/components/CampusMapWorkspace.tsx'), 'utf8');
  assert.ok(mapSrc.includes('vietnamMaskPane') && mapSrc.includes('maxBounds'), 'CampusMapWorkspace must mount vietnamMaskPane and maxBounds');
  console.log(`PASS 10: Vietnam-only boundary mask verified (${allPins.length}/${allPins.length} campuses inside, 4 foreign cities masked, Hoàng Sa & Trường Sa visible)`);
}

// 11. Old-province aliases (Nghị quyết 202/2025/QH15): Bình Định -> Gia Lai, Sóc Trăng -> TP. Cần Thơ
{
  const bdRes = await searchMod.resolveCampusMapSearch('Tìm trường ở Bình Định', { skipAI: true });
  assert.equal(bdRes.status, 'success');
  assert.ok(bdRes.items.some((item) => item.province === 'Gia Lai'), 'Bình Định query must resolve campuses in Gia Lai');
  assert.ok(bdRes.aliasNotice && bdRes.aliasNotice.includes('(nay thuộc Gia Lai)'), 'Bình Định query must include aliasNotice "(nay thuộc Gia Lai)"');

  const stRes = await searchMod.resolveCampusMapSearch('Tìm trường ở Sóc Trăng', { skipAI: true });
  assert.equal(stRes.status, 'success');
  assert.ok(stRes.items.some((item) => item.province === 'TP. Cần Thơ'), 'Sóc Trăng query must resolve campuses in TP. Cần Thơ');
  assert.ok(stRes.aliasNotice && stRes.aliasNotice.includes('(nay thuộc TP. Cần Thơ)'), 'Sóc Trăng query must include aliasNotice "(nay thuộc TP. Cần Thơ)"');
  console.log('PASS 11: Legacy province aliases (Bình Định -> Gia Lai, Sóc Trăng -> TP. Cần Thơ) resolve cleanly with "(nay thuộc ...)"');
}
