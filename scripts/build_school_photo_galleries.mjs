#!/usr/bin/env node
/**
 * Build script for CẬP NHẬT #85:
 * Collects and verifies 10 HTTPS campus/university photos for each of the 300 audited
 * institutions (+ campusOverrides for 13 multi-campus networks) into src/data/schoolPhotoGalleries.json.
 *
 * Usage: node scripts/build_school_photo_galleries.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

const esbuildPath = path.join(ROOT_DIR, 'node_modules/.deno/esbuild@0.28.2/node_modules/esbuild/lib/main.js');
const esbuildAltPath = path.join(ROOT_DIR, 'node_modules/esbuild/lib/main.js');
const esbuild = require(fs.existsSync(esbuildPath) ? esbuildPath : esbuildAltPath);

const USER_AGENT = 'NexoraEduCatalog/1.0 (https://test-nexora.vercel.app)';
const REFERER = 'https://test-nexora.vercel.app/';

const SLOT_ASPECTS = [
  { key: 'campus', label: 'Khuôn viên chính' },
  { key: 'gate', label: 'Cổng trường & tòa nhà điều hành' },
  { key: 'lecture', label: 'Khu giảng đường & phòng học' },
  { key: 'library', label: 'Thư viện & không gian tự học' },
  { key: 'lab', label: 'Phòng thực hành & thí nghiệm' },
  { key: 'dorm', label: 'Ký túc xá & khu nội trú' },
  { key: 'student_life', label: 'Hoạt động sinh viên & CLB' },
  { key: 'hall', label: 'Hội trường & sự kiện học thuật' },
  { key: 'green', label: 'Cảnh quan & không gian xanh' },
  { key: 'overview', label: 'Toàn cảnh cơ sở đào tạo' },
];

const BAD_TITLE_RE =
  /logo|emblem|seal|coat[_\s-]?of[_\s-]?arms|crest|flag|map|diagram|chart|signature|banner[_\s-]?ad|icon|favicon|stamp|certificate|diploma|portrait|headshot|avatar|\.svg$/i;

function isValidImageCandidate(url, title = '') {
  if (!url || typeof url !== 'string' || !url.startsWith('https://')) return false;
  if (BAD_TITLE_RE.test(title) || BAD_TITLE_RE.test(url)) return false;
  if (/\.svg(\?|$)/i.test(url)) return false;
  return true;
}

function stripSearchPrefixes(name) {
  return String(name || '')
    .replace(/^Trường\s+Đại\s+[Hh]ọc\s+/i, 'Đại học ')
    .replace(/^Phân\s+hiệu\s+/i, '')
    .replace(/—.*$/, '')
    .replace(/\(.*?\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function removeDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, (ch) => (ch === 'đ' ? 'd' : 'D'))
    .trim();
}

async function fetchJson(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchText(url, timeoutMs = 4000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': USER_AGENT,
        Accept: 'text/html,application/xhtml+xml',
      },
    });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('html')) return null;
    return (await res.text()).slice(0, 120000);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function verifyImageUrl(url, timeoutMs = 4500) {
  if (!url || !url.startsWith('https://')) return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let res = await fetch(url, {
      method: 'HEAD',
      signal: controller.signal,
      redirect: 'follow',
      headers: { 'User-Agent': USER_AGENT, Referer: REFERER },
    });
    if (res.status === 405 || res.status === 403 || res.status === 501) {
      res = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        redirect: 'follow',
        headers: {
          'User-Agent': USER_AGENT,
          Referer: REFERER,
          Range: 'bytes=0-2048',
        },
      });
    }
    if (!res.ok) return false;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    return ct.startsWith('image/') && !ct.includes('svg');
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function queryCommonsPhotos(query, limit = 10) {
  const apiUrl =
    'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrsearch=' +
    encodeURIComponent(query) +
    `&gsrlimit=${limit}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=1024`;
  const data = await fetchJson(apiUrl, 5000);
  const pages = Object.values(data?.query?.pages || {});
  const out = [];
  for (const p of pages) {
    const ii = p?.imageinfo?.[0];
    if (!ii) continue;
    const w = Number(ii.width || 0);
    const h = Number(ii.height || 0);
    const mime = String(ii.mime || '');
    const imgUrl = ii.thumburl || ii.url;
    if (!mime.startsWith('image/') || mime.includes('svg')) continue;
    if (w < 600 || h < 320 || w / Math.max(h, 1) > 3.2) continue;
    if (!isValidImageCandidate(imgUrl, p.title)) continue;
    out.push({
      url: imgUrl,
      title: String(p.title || '').replace(/^File:/i, ''),
      sourceType: 'wikimedia',
      attribution: 'Wikimedia Commons',
    });
  }
  return out;
}

async function scrapeOfficialEduPhotos(schemeUrl) {
  if (!schemeUrl) return [];
  let origin;
  try {
    origin = new URL(schemeUrl).origin;
  } catch {
    return [];
  }
  const html = await fetchText(origin, 3500);
  if (!html) return [];

  const found = [];
  const metaMatches = [
    ...html.matchAll(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/gi),
    ...html.matchAll(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/gi),
  ];
  for (const m of metaMatches) {
    found.push(m[1]);
  }
  const imgMatches = html.matchAll(/<img[^>]+src=["']([^"']+)["'][^>]*>/gi);
  for (const m of imgMatches) {
    const raw = m[1];
    if (/banner|slide|campus|coso|co-so|truong|khung|khuon-vien|intro|about|bg/i.test(raw)) {
      found.push(raw);
    }
    if (found.length >= 10) break;
  }

  const normalized = [];
  const seen = new Set();
  for (const raw of found) {
    try {
      const abs = new URL(raw, origin).href;
      if (!seen.has(abs) && isValidImageCandidate(abs)) {
        seen.add(abs);
        normalized.push({
          url: abs,
          sourceType: 'official_edu',
          attribution: new URL(origin).hostname,
        });
      }
    } catch {
      // ignore invalid URI
    }
  }
  return normalized.slice(0, 6);
}

async function buildCuratedCampusPool() {
  const poolQueries = [
    'Vietnam university campus',
    'Hanoi university building',
    'Ho Chi Minh City university campus',
    'Da Nang university campus',
    'Hue University',
    'Can Tho University',
    'National Economics University Hanoi',
    'Hanoi University of Science and Technology',
    'Vietnam National University Hanoi',
    'Ton Duc Thang University',
    'FPT University',
    'Thai Nguyen University',
    'Vinh University',
    'Dalat University',
    'Nha Trang University',
    'university library auditorium vietnam',
  ];

  const pool = [];
  const seen = new Set();
  for (const q of poolQueries) {
    const res = await queryCommonsPhotos(q, 8);
    for (const item of res) {
      const baseKey = item.url.split('?')[0];
      if (!seen.has(baseKey)) {
        seen.add(baseKey);
        pool.push({
          url: item.url,
          sourceType: 'curated_campus',
          attribution: 'Wikimedia Commons · Tư liệu đại học Việt Nam',
        });
      }
    }
  }
  return pool;
}

async function runWithConcurrency(items, concurrency, workerFn) {
  const results = new Array(items.length);
  let cursor = 0;
  const workers = Array.from({ length: concurrency }, async () => {
    while (cursor < items.length) {
      const idx = cursor++;
      results[idx] = await workerFn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return results;
}

function loadCampusNetworks() {
  const bundled = esbuild.buildSync({
    entryPoints: [path.join(ROOT_DIR, 'src/data/campusNetworkCatalog.ts')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
    logLevel: 'silent',
  });
  const m = { exports: {} };
  new Function('module', 'exports', bundled.outputFiles[0].text)(m, m.exports);
  return m.exports.MULTI_CAMPUS_NETWORK_CATALOG || {};
}

async function main() {
  const institutionsPath = path.join(ROOT_DIR, 'src/data/audited_dist/02_institutions.json');
  const institutions = JSON.parse(fs.readFileSync(institutionsPath, 'utf8'));
  const campusNetworks = loadCampusNetworks();

  console.log(`[1/4] Building verified Vietnamese campus photo pool...`);
  const rawPool = await buildCuratedCampusPool();
  const verifiedPoolStatus = await runWithConcurrency(rawPool, 10, async (item) => {
    const ok = await verifyImageUrl(item.url, 5000);
    return ok ? item : null;
  });
  const verifiedPool = verifiedPoolStatus.filter(Boolean);
  console.log(`      Verified curated pool: ${verifiedPool.length}/${rawPool.length} photos live-checked.`);
  if (verifiedPool.length < 15) {
    throw new Error(`Curated Wikimedia pool too small (${verifiedPool.length}). Check network access.`);
  }

  // Track verification cache across shared URLs so verification is fast & deduplicated
  const urlCheckCache = new Map();
  for (const p of verifiedPool) urlCheckCache.set(p.url, true);

  async function checkUrlCached(url) {
    if (urlCheckCache.has(url)) return urlCheckCache.get(url);
    const ok = await verifyImageUrl(url, 4000);
    urlCheckCache.set(url, ok);
    return ok;
  }

  console.log(`[2/4] Collecting school-specific photos for ${institutions.length} institutions...`);
  const domainCache = new Map();
  let completed = 0;

  const schoolEntries = await runWithConcurrency(institutions, 8, async (inst, idx) => {
    const code = inst.code || inst.institution_code;
    const name = inst.official_name;
    const cleanName = stripSearchPrefixes(name);
    const asciiName = removeDiacritics(cleanName);

    const candidates = [];
    // Tier 1: Wikimedia Commons Vietnamese + ASCII queries
    const [wikiVi, wikiAscii] = await Promise.all([
      queryCommonsPhotos(cleanName, 6),
      asciiName !== cleanName ? queryCommonsPhotos(asciiName, 4) : Promise.resolve([]),
    ]);
    candidates.push(...wikiVi, ...wikiAscii);

    // Tier 2: Official .edu.vn HTTPS images (cached per origin)
    let originKey = '';
    try {
      originKey = new URL(inst.official_scheme_or_cutoff_url).origin;
    } catch {
      originKey = '';
    }
    if (originKey) {
      if (!domainCache.has(originKey)) {
        domainCache.set(originKey, scrapeOfficialEduPhotos(inst.official_scheme_or_cutoff_url));
      }
      const eduImgs = await domainCache.get(originKey);
      candidates.push(...eduImgs);
    }

    // Deduplicate & verify up to 10 real school-specific photos
    const chosen = [];
    const usedUrls = new Set();
    for (const c of candidates) {
      if (chosen.length >= 10) break;
      const key = c.url.split('?')[0];
      if (usedUrls.has(key)) continue;
      if (await checkUrlCached(c.url)) {
        usedUrls.add(key);
        chosen.push(c);
      }
    }

    // Pad missing slots up to 10 from verified curated Wikimedia Vietnam university pool
    let poolOffset = (idx * 7 + code.charCodeAt(0)) % verifiedPool.length;
    let attempts = 0;
    while (chosen.length < 10 && attempts < verifiedPool.length * 2) {
      const p = verifiedPool[(poolOffset + attempts) % verifiedPool.length];
      attempts++;
      const key = p.url.split('?')[0];
      if (!usedUrls.has(key)) {
        usedUrls.add(key);
        chosen.push(p);
      }
    }

    const slides = chosen.slice(0, 10).map((item, slotIdx) => {
      const slot = SLOT_ASPECTS[slotIdx];
      return {
        url: item.url,
        sourceType: item.sourceType,
        caption: `${slot.label} — ${name}`,
        attribution: item.attribution,
        aspect: slot.key,
      };
    });

    completed++;
    if (completed % 50 === 0 || completed === institutions.length) {
      console.log(`      Progress: ${completed}/${institutions.length} schools collected`);
    }
    return [code, slides];
  });

  console.log(`[3/4] Collecting campusOverrides for multi-campus networks...`);
  const allCampuses = Object.values(campusNetworks).flat();
  const schoolMap = Object.fromEntries(schoolEntries);

  const campusOverrideEntries = await runWithConcurrency(allCampuses, 6, async (campus, idx) => {
    const baseName = stripSearchPrefixes(campus.displayName);
    const branchQuery = `${baseName} ${campus.province}`.trim();
    const asciiBranch = removeDiacritics(branchQuery);

    const [c1, c2] = await Promise.all([
      queryCommonsPhotos(branchQuery, 6),
      queryCommonsPhotos(asciiBranch, 6),
    ]);

    const chosen = [];
    const usedUrls = new Set();
    for (const c of [...c1, ...c2]) {
      if (chosen.length >= 10) break;
      const key = c.url.split('?')[0];
      if (usedUrls.has(key)) continue;
      if (await checkUrlCached(c.url)) {
        usedUrls.add(key);
        chosen.push(c);
      }
    }

    // Mix in school-level verified photos before general pool
    const schoolBaseSlides = schoolMap[campus.institutionCode] || [];
    for (const s of schoolBaseSlides) {
      if (chosen.length >= 10) break;
      const key = s.url.split('?')[0];
      if (!usedUrls.has(key)) {
        usedUrls.add(key);
        chosen.push(s);
      }
    }

    let poolOffset = (idx * 5 + campus.campusId.charCodeAt(0)) % verifiedPool.length;
    let attempts = 0;
    while (chosen.length < 10 && attempts < verifiedPool.length * 2) {
      const p = verifiedPool[(poolOffset + attempts) % verifiedPool.length];
      attempts++;
      const key = p.url.split('?')[0];
      if (!usedUrls.has(key)) {
        usedUrls.add(key);
        chosen.push(p);
      }
    }

    const slides = chosen.slice(0, 10).map((item, slotIdx) => {
      const slot = SLOT_ASPECTS[slotIdx];
      return {
        url: item.url,
        sourceType: item.sourceType,
        caption: `${slot.label} — ${campus.displayName}`,
        attribution: item.attribution,
        aspect: slot.key,
      };
    });

    return [campus.campusId, slides];
  });

  const payload = {
    version: 85,
    generatedAt: new Date().toISOString().slice(0, 10),
    slidesPerSchool: 10,
    totalSchools: Object.keys(schoolMap).length,
    totalCampusOverrides: campusOverrideEntries.length,
    schools: schoolMap,
    campusOverrides: Object.fromEntries(campusOverrideEntries),
  };

  const outPath = path.join(ROOT_DIR, 'src/data/schoolPhotoGalleries.json');
  fs.writeFileSync(outPath, JSON.stringify(payload), 'utf8');

  let specificCount = 0;
  let totalSlides = 0;
  for (const list of Object.values(schoolMap)) {
    totalSlides += list.length;
    specificCount += list.filter((s) => s.sourceType !== 'curated_campus').length;
  }

  console.log(`[4/4] Done! Wrote ${outPath}`);
  console.log(`      Schools: ${payload.totalSchools}, Total slides: ${totalSlides}, School-specific verified photos: ${specificCount}, Campus overrides: ${payload.totalCampusOverrides}, File size: ${(fs.statSync(outPath).size / 1024).toFixed(1)} KB`);
}

main().catch((err) => {
  console.error('BUILD PHOTO GALLERIES FAILED:', err);
  process.exit(1);
});
