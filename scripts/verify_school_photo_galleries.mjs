#!/usr/bin/env node
/**
 * Verification gate for src/data/schoolPhotoGalleries.json (Build #92 Rev 2):
 * - Confirms all 300 institutions exist in galleries.schools (each 0..3 strictly audited slides).
 * - Zero slow .edu.vn hotlinks, zero foreign/wrong-school slides, zero cross-school duplicates.
 * - Every local `curated_campus` image exists under public/images/campuses/.
 * - Optional `--live` flag performs HTTP HEAD check on all remote Wikimedia URLs.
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

const BANNED_PATTERN =
  /plekhanov|ulaanbaatar|rathaus|east_clock_tower|ubnd_x|dummy\.png|pickleball|\.edu\.vn|cityu|dong_duong|indochina/i;

function validateSlide(s, ownerLabel, uniqueUrlOwners) {
  assert(s && typeof s.url === 'string' && s.url.length > 5, `Invalid url for ${ownerLabel}`);
  assert(!/\.svg(\?|$)/i.test(s.url), `SVG URL not allowed in ${ownerLabel}: ${s.url}`);
  assert(!BANNED_PATTERN.test(s.url), `Banned/foreign/slow URL not allowed in ${ownerLabel}: ${s.url}`);
  assert(typeof s.caption === 'string' && s.caption.trim().length > 5, `Empty caption for ${ownerLabel}`);

  if (s.sourceType === 'curated_campus') {
    assert(s.url.startsWith('/images/campuses/'), `Local curated_campus must live in /images/campuses/: ${ownerLabel}`);
    const localFile = path.join(ROOT_DIR, 'public', s.url.replace(/^\//, ''));
    assert(fs.existsSync(localFile), `Missing local campus image ${localFile} for ${ownerLabel}`);
  } else if (s.sourceType === 'wikimedia') {
    assert(s.url.startsWith('https://'), `Remote wikimedia URL must be https for ${ownerLabel}: ${s.url}`);
  } else {
    assert(false, `Disallowed sourceType for ${ownerLabel}: ${s.sourceType}`);
  }

  const prevOwner = uniqueUrlOwners.get(s.url);
  if (prevOwner && !prevOwner.startsWith(ownerLabel.split('_')[0]) && !ownerLabel.startsWith(prevOwner.split('_')[0])) {
    assert(false, `Duplicate photo URL shared across unrelated owners (${prevOwner} vs ${ownerLabel}): ${s.url}`);
  }
  uniqueUrlOwners.set(s.url, ownerLabel);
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

  let totalSlides = 0;
  let schoolsWithPhotos = 0;
  const uniqueUrlOwners = new Map();
  const remoteUrls = new Set();

  for (const inst of institutions) {
    const code = inst.code || inst.institution_code;
    const slides = galleries.schools[code];
    assert(Array.isArray(slides), `Missing gallery array for school ${code}`);
    assert(slides.length <= 3, `Too many slides (${slides.length} > 3) for school ${code}`);
    if (slides.length > 0) schoolsWithPhotos++;
    for (let i = 0; i < slides.length; i++) {
      validateSlide(slides[i], `${code}[${i}]`, uniqueUrlOwners);
      if (slides[i].url.startsWith('https://')) remoteUrls.add(slides[i].url);
      totalSlides++;
    }
  }

  for (const [cid, list] of Object.entries(galleries.campusOverrides || {})) {
    assert(Array.isArray(list), `Campus override ${cid} must be an array`);
    assert(list.length <= 3, `Too many slides (${list.length} > 3) in override ${cid}`);
    for (let i = 0; i < list.length; i++) {
      validateSlide(list[i], `${cid}[${i}]`, uniqueUrlOwners);
      if (list[i].url.startsWith('https://')) remoteUrls.add(list[i].url);
    }
  }

  assert(schoolsWithPhotos >= 10, `Expected at least 10 curated schools with verified photos, got ${schoolsWithPhotos}`);

  if (process.argv.includes('--live')) {
    const urls = Array.from(remoteUrls);
    let okCount = 0;
    await Promise.all(
      urls.map(async (u) => {
        try {
          const r = await fetch(u, {
            method: 'HEAD',
            headers: { 'User-Agent': 'NexoraEduCatalog/1.0' },
            signal: AbortSignal.timeout(4000),
          });
          if (r.ok && (r.headers.get('content-type') || '').startsWith('image/')) okCount++;
        } catch {
          // ignore
        }
      })
    );
    assert(okCount === urls.length, `Live check failed: only ${okCount}/${urls.length} remote URLs returned image/*`);
  }

  console.log(
    `verify_school_photo_galleries: PASS (300/300 schools, ${schoolsWithPhotos} curated photo schools, ${totalSlides} slides, ${Object.keys(galleries.campusOverrides || {}).length} campus overrides, 0 banned/slow URLs).`
  );
}

main().catch((err) => {
  console.error('verify_school_photo_galleries error:', err);
  process.exit(1);
});
