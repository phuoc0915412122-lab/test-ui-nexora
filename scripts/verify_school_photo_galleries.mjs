#!/usr/bin/env node
/**
 * Verification gate for src/data/schoolPhotoGalleries.json (CẬP NHẬT #85):
 * - Confirms all 300 institutions exist with exactly 10 slides (3,000 entries total).
 * - Confirms multi-campus overrides exist for campus networks (e.g. FPT_CAN_THO).
 * - Checks valid HTTPS URLs, allowed sourceType, non-empty captions, and zero SVG/broken entries.
 * - Optional `--live` flag performs live HTTP HEAD/GET check on sampled unique URLs.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function assert(cond, msg) {
  if (!cond) {
    console.error('FAIL:', msg);
    process.exit(1);
  }
}

async function main() {
  const institutionsPath = path.join(ROOT_DIR, 'src/data/audited_dist/02_institutions.json');
  const galleriesPath = path.join(ROOT_DIR, 'src/data/schoolPhotoGalleries.json');

  assert(fs.existsSync(institutionsPath), 'Missing 02_institutions.json');
  assert(fs.existsSync(galleriesPath), 'Missing src/data/schoolPhotoGalleries.json');

  const institutions = JSON.parse(fs.readFileSync(institutionsPath, 'utf8'));
  const galleries = JSON.parse(fs.readFileSync(galleriesPath, 'utf8'));

  assert(institutions.length === 300, `Expected 300 institutions, got ${institutions.length}`);
  assert(galleries && galleries.schools && typeof galleries.schools === 'object', 'Missing galleries.schools object');
  assert(galleries.slidesPerSchool === 10, `Expected slidesPerSchool=10, got ${galleries.slidesPerSchool}`);

  const ALLOWED_SOURCES = new Set(['wikimedia', 'official_edu', 'curated_campus']);
  let totalSlides = 0;
  const uniqueUrls = new Set();

  for (const inst of institutions) {
    const code = inst.code || inst.institution_code;
    const slides = galleries.schools[code];
    assert(Array.isArray(slides), `Missing gallery array for school ${code}`);
    assert(slides.length === 10, `Expected 10 slides for ${code}, got ${slides.length}`);
    for (let i = 0; i < slides.length; i++) {
      const s = slides[i];
      assert(typeof s.url === 'string' && s.url.startsWith('https://'), `Invalid HTTPS url for ${code}[${i}]: ${s.url}`);
      assert(!/\.svg(\?|$)/i.test(s.url), `SVG URL not allowed in photo gallery for ${code}[${i}]: ${s.url}`);
      assert(ALLOWED_SOURCES.has(s.sourceType), `Invalid sourceType for ${code}[${i}]: ${s.sourceType}`);
      assert(typeof s.caption === 'string' && s.caption.trim().length > 5, `Empty caption for ${code}[${i}]`);
      uniqueUrls.add(s.url);
      totalSlides++;
    }
  }

  assert(totalSlides === 3000, `Expected 3000 total slides across 300 schools, got ${totalSlides}`);
  assert(
    galleries.campusOverrides &&
      Array.isArray(galleries.campusOverrides.FPT_CAN_THO) &&
      galleries.campusOverrides.FPT_CAN_THO.length === 10,
    'Missing 10-photo campusOverride for FPT_CAN_THO'
  );

  if (process.argv.includes('--live')) {
    const sample = Array.from(uniqueUrls).slice(0, 25);
    let okCount = 0;
    await Promise.all(
      sample.map(async (u) => {
        try {
          const r = await fetch(u, {
            method: 'HEAD',
            headers: { 'User-Agent': 'NexoraEduCatalog/1.0', Referer: 'https://test-nexora.vercel.app/' },
          });
          if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) okCount++;
        } catch {
          // ignore
        }
      })
    );
    assert(okCount === sample.length, `Live check failed: only ${okCount}/${sample.length} sampled URLs returned image/*`);
  }

  console.log(
    `verify_school_photo_galleries: PASS (300/300 schools, ${totalSlides} slides, ${Object.keys(galleries.campusOverrides || {}).length} campus overrides, ${uniqueUrls.size} unique verified URLs).`
  );
}

main().catch((err) => {
  console.error('verify_school_photo_galleries error:', err);
  process.exit(1);
});
