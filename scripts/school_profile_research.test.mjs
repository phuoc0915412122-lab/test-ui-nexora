import assert from 'node:assert/strict';
import {
  researchSchoolCampusLife,
  researchSchoolProfile,
  sanitizeYouTubeUrl
} from './school_profile_research.mjs';

const school = {
  institution_code: 'ABC',
  official_name: 'Trường Đại học Mẫu',
  official_scheme_or_cutoff_url: 'https://mau.edu.vn/tuyen-sinh'
};

const evidence = {
  admissions: 'Năm 2026, trường xét tuyển theo phương thức xét điểm thi tốt nghiệp THPT.',
  cutoff: 'Năm 2025, ngành Khoa học máy tính tổ hợp A00 điểm trúng tuyển 27,5/30 điểm.',
  tuition: 'Học phí năm học 2026–2027 ngành Khoa học máy tính là 32 triệu đồng/năm.',
  scholarships: 'Học bổng Tài năng 2026 dành cho sinh viên đạt thành tích cao, trị giá 20 triệu đồng.'
};

function makeSearchResult(category) {
  return {
    title: 'Thông tin ' + category + ' - Trường Đại học Mẫu',
    url: 'https://mau.edu.vn/' + category,
    content: evidence[category],
    summary: evidence[category],
    snippet: evidence[category],
    authority: 4,
    rerank_score: 2.8,
    date: '2026-10-01T00:00:00Z'
  };
}

function makeMockFetch({ untrusted = false } = {}) {
  const calls = [];
  const mockFetch = async (url, options) => {
    const request = JSON.parse(options.body);
    calls.push({ url: String(url), request, authorization: options.headers.Authorization });

    if (String(url).endsWith('/tools/search')) {
      const query = request.query.toLocaleLowerCase('vi');
      let category = 'admissions';
      if (query.includes('điểm chuẩn')) category = 'cutoff';
      if (query.includes('học phí')) category = 'tuition';
      if (query.includes('học bổng')) category = 'scholarships';
      return new Response(JSON.stringify({
        results: [untrusted
          ? { ...makeSearchResult(category), url: 'https://mau.edu.vn.attacker.example/' + category }
          : makeSearchResult(category)]
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }

    const sourceIds = { admissions: 'S1', cutoff: 'S2', tuition: 'S3', scholarships: 'S4' };
    const answer = {
      admissionsYear: '2026',
      admissionMethods: [{
        name: 'Xét điểm thi tốt nghiệp THPT',
        detail: 'Trường sử dụng kết quả kỳ thi tốt nghiệp THPT.',
        sourceId: sourceIds.admissions,
        evidenceQuote: evidence.admissions
      }],
      cutoffFacts: [{
        programName: 'Khoa học máy tính',
        admissionsYear: '2025',
        method: 'Thi tốt nghiệp THPT',
        combination: 'A00',
        score: '27,5',
        scale: '30',
        note: '',
        sourceId: sourceIds.cutoff,
        evidenceQuote: evidence.cutoff
      }, {
        programName: 'Ngành không có nguồn',
        admissionsYear: '2025',
        score: '99',
        sourceId: 'S99',
        evidenceQuote: 'Không có trong nguồn.'
      }, {
        programName: 'Khoa học máy tính',
        admissionsYear: '2025',
        score: '99',
        scale: '30',
        sourceId: sourceIds.cutoff,
        evidenceQuote: evidence.cutoff
      }],
      tuitionFacts: [{
        programName: 'Khoa học máy tính',
        academicYear: '2026–2027',
        amount: '32 triệu đồng/năm',
        unit: 'đồng/năm',
        note: '',
        sourceId: sourceIds.tuition,
        evidenceQuote: evidence.tuition
      }],
      scholarships: [{
        name: 'Học bổng Tài năng',
        detail: 'Dành cho sinh viên có thành tích cao, trị giá 20 triệu đồng.',
        academicYear: '2026',
        status: 'chưa rõ',
        sourceId: sourceIds.scholarships,
        evidenceQuote: evidence.scholarships
      }],
      verificationNotes: []
    };
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(answer) } }] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  };
  return { calls, mockFetch };
}

const loaders = {
  loadInstitutions: async () => [school],
  loadPolicy: async () => ({ officialHomepage: 'https://mau.edu.vn' })
};

const missingKey = await researchSchoolProfile({
  body: { institutionCode: 'ABC' },
  env: {},
  ...loaders
});
assert.equal(missingKey.status, 503);
assert.match(missingKey.body.error, /DEEPSEEK_API_KEY/);

const { calls, mockFetch } = makeMockFetch();
const result = await researchSchoolProfile({
  body: { institutionCode: 'ABC', majorName: 'Khoa học máy tính', comboCode: 'A00' },
  clientKey: 'deepseek-test-success',
  env: { DAMINFINiTE: 'test-key' },
  fetchImpl: mockFetch,
  ...loaders
});

assert.equal(result.status, 200);
assert.equal(calls.filter((call) => call.url.endsWith('/tools/search')).length, 4);
assert.equal(calls.filter((call) => call.url.endsWith('/chat/completions')).length, 1);
assert.ok(calls.every((call) => call.authorization === 'Bearer test-key'));
assert.ok(calls.filter((call) => call.url.endsWith('/tools/search')).every((call) => call.request.need_content === true));
assert.equal(result.body.data.provider, 'DeepSeek');
assert.equal(result.body.data.model, 'deepseek-chat');
assert.equal(result.body.data.admissionsYear, '2026');
assert.equal(result.body.data.admissionMethods.length, 1);
assert.equal(result.body.data.cutoffFacts.length, 1);
assert.equal(result.body.data.tuitionFacts.length, 1);
assert.equal(result.body.data.scholarships.length, 1);
assert.ok(result.body.data.sources.every((source) => source.url.startsWith('https://mau.edu.vn/')));
assert.equal(result.body.data.cutoffFacts[0].sourceUrl, 'https://mau.edu.vn/cutoff');
assert.equal(result.body.data.tuitionFacts[0].sourceUrl, 'https://mau.edu.vn/tuition');
assert.equal(result.body.data.scholarships[0].sourceUrl, 'https://mau.edu.vn/scholarships');

const { calls: untrustedCalls, mockFetch: untrustedFetch } = makeMockFetch({ untrusted: true });
const untrustedResult = await researchSchoolProfile({
  body: { institutionCode: 'ABC' },
  clientKey: 'deepseek-test-untrusted',
  env: { DEEPSEEK_API_KEY: 'test-key' },
  fetchImpl: untrustedFetch,
  ...loaders
});
assert.equal(untrustedResult.status, 422);
assert.equal(untrustedCalls.filter((call) => call.url.endsWith('/chat/completions')).length, 0);

// Groq fallback when DeepSeek returns 402 (credits exhausted)
const groqFallbackFetch = async (url, options) => {
  const u = String(url);
  if (u.includes('api.deepseek.com')) {
    return new Response(JSON.stringify({ error: { message: 'Insufficient Balance' } }), {
      status: 402,
      headers: { 'Content-Type': 'application/json' }
    });
  }
  if (u.startsWith('https://mau.edu.vn/')) {
    return new Response('<html><body>' + evidence.admissions + ' ' + evidence.tuition + '</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    });
  }
  if (u.includes('api.groq.com/openai/v1/chat/completions')) {
    assert.equal(options.headers.Authorization, 'Bearer groq-test-key');
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            admissionsYear: '2026',
            admissionMethods: [{
              name: 'Xét điểm thi tốt nghiệp THPT',
              detail: 'Trường sử dụng kết quả kỳ thi tốt nghiệp THPT.',
              sourceId: 'S1',
              evidenceQuote: evidence.admissions
            }],
            cutoffFacts: [],
            tuitionFacts: [],
            scholarships: [],
            verificationNotes: []
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  throw new Error('Unexpected URL in Groq fallback test: ' + u);
};
const groqFallbackResult = await researchSchoolProfile({
  body: { institutionCode: 'ABC', forceRefresh: true },
  clientKey: 'groq-fallback-test',
  env: { DEEPSEEK_API_KEY: 'ds-exhausted', GROQ_API_KEY: 'groq-test-key' },
  fetchImpl: groqFallbackFetch,
  ...loaders
});
assert.equal(groqFallbackResult.status, 200);
assert.equal(groqFallbackResult.body.data.provider, 'Groq');
assert.equal(groqFallbackResult.body.data.admissionMethods.length, 1);

// Groq 401 error reports Groq (not DeepSeek)
const groqAuthErrResult = await researchSchoolProfile({
  body: { institutionCode: 'ABC', forceRefresh: true },
  clientKey: 'groq-auth-err-test',
  env: { GROQ_API_KEY: 'groq-bad-key' },
  fetchImpl: async (url) => {
    const u = String(url);
    if (u.startsWith('https://mau.edu.vn/')) {
      return new Response('<html><body>' + evidence.admissions + '</body></html>', { status: 200 });
    }
    if (u.includes('api.groq.com')) {
      return new Response(JSON.stringify({ error: { message: 'Invalid API key' } }), { status: 401 });
    }
    throw new Error('Unexpected URL: ' + u);
  },
  ...loaders
});
assert.equal(groqAuthErrResult.status, 503);
assert.match(groqAuthErrResult.body.error, /Groq/);
assert.match(groqAuthErrResult.body.error, /GROQ_API_KEY/);

// Campus life, exam challenges, per-semester tuition & YouTube sanitization checks
assert.equal(
  sanitizeYouTubeUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&si=tracking'),
  'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
);
assert.equal(sanitizeYouTubeUrl('https://youtu.be/abcDEF12?t=5'), 'https://youtu.be/abcDEF12');
assert.equal(sanitizeYouTubeUrl('https://www.youtube.com/@hust-bachkhoahanoi7719/'), 'https://www.youtube.com/@hust-bachkhoahanoi7719');
assert.equal(sanitizeYouTubeUrl('https://evil.example.com/watch?v=dQw4w9WgXcQ'), '');
assert.equal(sanitizeYouTubeUrl('javascript:alert(1)'), '');

const campusSchool = {
  institution_code: 'CLIFE',
  official_name: 'Trường Đại học Đời Sống Mẫu',
  official_scheme_or_cutoff_url: 'https://life.edu.vn/tuyen-sinh'
};
const campusEvidence = {
  life: 'Ký túc xá khu A có sức chứa 2000 sinh viên và hơn 30 câu lạc bộ học thuật.',
  exams: 'Sinh viên ngành kỹ thuật thi giữa kỳ và cuối kỳ tín chỉ, yêu cầu TOEIC 550 trước tốt nghiệp.',
  tuition: 'Học phí chương trình chuẩn học kỳ 1 năm học 2026 là 14 triệu đồng cho 16 tín chỉ.'
};

const campusMockFetch = async (url, options = {}) => {
  const payload = JSON.parse(options.body || '{}');
  if (url.endsWith('/tools/search')) {
    const q = String(payload.query || '');
    if (q.includes('site:youtube.com')) {
      return new Response(
        JSON.stringify({
          results: [
            {
              url: 'https://www.youtube.com/watch?v=CampusTour99&si=abc',
              title: 'Campus Tour Đại học Đời Sống Mẫu',
              snippet: 'Review ký túc xá và thư viện'
            },
            {
              url: 'https://not-youtube.example.org/video/123',
              title: 'Link giả mạo không phải YouTube',
              snippet: 'Phải bị lọc bỏ'
            }
          ]
        }),
        { status: 200 }
      );
    }
    const items = [];
    if (q.includes('ký túc xá')) {
      items.push({ url: 'https://life.edu.vn/ktx', title: 'Đời sống sinh viên', snippet: campusEvidence.life });
    }
    if (q.includes('quy chế đào tạo')) {
      items.push({ url: 'https://life.edu.vn/quy-che', title: 'Quy chế đào tạo', snippet: campusEvidence.exams });
    }
    if (q.includes('học phí')) {
      items.push({ url: 'https://life.edu.vn/hoc-phi', title: 'Thông báo học phí', snippet: campusEvidence.tuition });
    }
    return new Response(JSON.stringify({ results: items }), { status: 200 });
  }
  if (url.endsWith('/chat/completions')) {
    return new Response(
      JSON.stringify({
        choices: [
          {
            message: {
              content: JSON.stringify({
                campusLifeHighlights: [
                  {
                    title: 'Ký túc xá & CLB',
                    detail: 'KTX có sức chứa 2000 sinh viên cùng hơn 30 câu lạc bộ.',
                    evidenceQuote: campusEvidence.life,
                    sourceUrl: 'https://life.edu.vn/ktx'
                  }
                ],
                examsAndChallenges: [
                  {
                    title: 'Thi tín chỉ & Ngoại ngữ',
                    detail: 'Thi giữa kỳ và cuối kỳ tín chỉ, chuẩn đầu ra TOEIC 550.',
                    evidenceQuote: campusEvidence.exams,
                    sourceUrl: 'https://life.edu.vn/quy-che'
                  }
                ],
                tuitionByMajorSemester: [
                  {
                    majorOrProgram: 'Chương trình chuẩn',
                    perSemesterEstimate: '14 triệu đồng / học kỳ 1',
                    perCreditOrYear: '16 tín chỉ',
                    notes: 'Thu theo từng học kỳ.',
                    evidenceQuote: campusEvidence.tuition,
                    sourceUrl: 'https://life.edu.vn/hoc-phi'
                  }
                ],
                youtubeVideos: [
                  {
                    title: 'Campus Tour Đại học Đời Sống Mẫu',
                    channelName: 'Sinh viên Review',
                    url: 'https://www.youtube.com/watch?v=CampusTour99&si=abc',
                    summary: 'Review ký túc xá và thư viện'
                  },
                  {
                    title: 'Video ngoài YouTube phải bị lọc',
                    channelName: 'Fake',
                    url: 'https://not-youtube.example.org/video/123',
                    summary: 'Fake'
                  }
                ]
              })
            }
          }
        ]
      }),
      { status: 200 }
    );
  }
  throw new Error(`Unexpected URL: ${url}`);
};

const campusResult = await researchSchoolCampusLife({
  body: { institutionCode: 'CLIFE' },
  clientKey: 'campus-life-test',
  env: { DEEPSEEK_API_KEY: 'test-key' },
  fetchImpl: campusMockFetch,
  loadInstitutions: async () => [campusSchool],
  loadPolicy: async () => ({ official_website: 'https://life.edu.vn' })
});

assert.equal(campusResult.status, 200);
assert.equal(campusResult.body.success, true);
assert.equal(campusResult.body.campusLifeHighlights.length, 1);
assert.equal(campusResult.body.examsAndChallenges.length, 1);
assert.equal(campusResult.body.tuitionByMajorSemester.length, 1);
assert.equal(campusResult.body.youtubeVideos.length, 1);
assert.equal(campusResult.body.youtubeVideos[0].url, 'https://www.youtube.com/watch?v=CampusTour99');

// #85 10-photo school gallery, 3000ms carousel cadence, and SVG fallback checks
const fs = await import('node:fs');
const path = await import('node:path');
const { fileURLToPath } = await import('node:url');
const __testDir = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__testDir, '..');

const heroSrc = fs.readFileSync(path.join(rootDir, 'src/features/schools/SchoolDetailHero.tsx'), 'utf8');
assert.ok(heroSrc.includes('CAROUSEL_AUTO_ADVANCE_MS = 3000'), 'SchoolDetailHero must advance every 3000ms');

const galleryPath = path.join(rootDir, 'src/data/schoolPhotoGalleries.json');
assert.ok(fs.existsSync(galleryPath), 'schoolPhotoGalleries.json must exist');
const galleryData = JSON.parse(fs.readFileSync(galleryPath, 'utf8'));
assert.equal(galleryData.totalSchools, 300);
assert.equal(galleryData.slidesPerSchool, 10);
assert.ok(Array.isArray(galleryData.campusOverrides?.FPT_CAN_THO) && galleryData.campusOverrides.FPT_CAN_THO.length === 10);

const esbuildPath = path.join(rootDir, 'node_modules/.deno/esbuild@0.28.2/node_modules/esbuild/lib/main.js');
const { buildSync } = await import('file://' + esbuildPath.replace(/\\/g, '/'));
const gallerySvcBundle = buildSync({
  entryPoints: [path.join(rootDir, 'src/services/schoolPhotoGalleryService.ts')],
  bundle: true,
  write: false,
  format: 'esm',
  platform: 'node',
  logLevel: 'silent',
});
const gallerySvc = await import('data:text/javascript;base64,' + Buffer.from(gallerySvcBundle.outputFiles[0].text).toString('base64'));
const fallbackUri = gallerySvc.buildCampusFallbackSvgDataUri('FPT-CT', 'ĐH FPT Cần Thơ', 'Cần Thơ', 'Khuôn viên chính', 0, false);
assert.ok(fallbackUri.startsWith('data:image/svg+xml;charset=UTF-8,') && fallbackUri.includes('FPT-CT'), 'SVG fallback data URI must carry campus badge');

console.log('school_profile_research: DeepSeek search, official-source filtering, citations, campus-life, 300x10 photo gallery & 3s carousel checks passed');
