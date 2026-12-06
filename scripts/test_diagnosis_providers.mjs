/**
 * Provider-routing test for the automatic dossier diagnosis.
 * Usage: bun scripts/test_diagnosis_providers.mjs
 *
 * With no real key it still proves WHERE the request goes:
 * a fake Groq key must produce a Groq auth error (not a DeepSeek one).
 */
import {
  handleCounselorChatRequest,
  handleCounselorStatusRequest,
  handleDossierAnalysisRequest
} from './counselor_backend.mjs';
import {
  clearDeepSeekAnalysisCache,
  resolveAnalysisProvider
} from './deepseek_analysis.mjs';
import { resetGroqKeyPoolState } from './groq_key_pool.mjs';

const sampleBody = {
  scores: { math: 8.5, physics: 8, english: 7.5, chemistry: 7 },
  careerInterests: 'công nghệ thông tin, robot, AI',
  careerStrengths: 'tư duy logic, toán tốt',
  dominantRiasec: 'IRC'
};

let failures = 0;

function check(name, condition, detail = '') {
  const ok = Boolean(condition);
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} · ${name}${detail ? ` → ${detail}` : ''}`);
}

// 1. Pure resolution rules
check('auto chọn Groq khi có GROQ_API_KEY', resolveAnalysisProvider('', { GROQ_API_KEY: 'gsk_x' }) === 'groq');
check('auto rơi về DeepSeek khi chỉ có DeepSeek key', resolveAnalysisProvider('', { DEEPSEEK_API_KEY: 'sk-x' }) === 'deepseek');
check('chọn tay deepseek được tôn trọng', resolveAnalysisProvider('deepseek', { GROQ_API_KEY: 'gsk_x', DEEPSEEK_API_KEY: 'sk-x' }) === 'deepseek');
check('chọn tay groq được tôn trọng', resolveAnalysisProvider('groq', { DEEPSEEK_API_KEY: 'sk-x', GROQ_API_KEY: 'gsk_x' }) === 'groq');
check('không có key nào → rỗng', resolveAnalysisProvider('', {}) === '');
check('ép groq nhưng thiếu key → rỗng', resolveAnalysisProvider('groq', { DEEPSEEK_API_KEY: 'sk-x' }) === '');

// 2. No key at all must fail before any network call
const noKey = await handleDossierAnalysisRequest({ body: sampleBody, headers: {}, env: {} });
check('không cấu hình key → 503 AI_NOT_CONFIGURED', noKey.status === 503 && noKey.data.code === 'AI_NOT_CONFIGURED', JSON.stringify(noKey.data));

// 3. DeepSeek requested but not configured → must NOT silently use Groq
const dsMissing = await handleDossierAnalysisRequest({
  body: { ...sampleBody, aiProvider: 'deepseek' },
  headers: {},
  env: { GROQ_API_KEY: 'gsk_fake_key_for_routing_test' }
});
check('ép deepseek thiếu key → 503 chứ không dùng Groq', dsMissing.status === 503 && dsMissing.data.code === 'AI_NOT_CONFIGURED', JSON.stringify(dsMissing.data));

// 4. Fake Groq key → Groq rejects it, proving the request lands on Groq
const groqAttempt = await handleDossierAnalysisRequest({
  body: { ...sampleBody, aiProvider: 'groq' },
  headers: {},
  env: { GROQ_API_KEY: 'gsk_fake_key_for_routing_test' }
});
check(
  'key Groq giả → lỗi xác thực từ Groq (đúng nhà cung cấp)',
  groqAttempt.data.code === 'AI_AUTH_ERROR' && (groqAttempt.status === 401 || groqAttempt.status === 403),
  `${groqAttempt.status} ${groqAttempt.data.code} ${String(groqAttempt.data.error || '').slice(0, 80)}`
);

const origFetch = globalThis.fetch;
try {
  // 5. Invalid JSON model output on Groq (no ReferenceError: P, retries 2x -> INVALID_MODEL_RESPONSE)
  clearDeepSeekAnalysisCache();
  let invalidModelAttempts = 0;
  globalThis.fetch = async () => {
    invalidModelAttempts += 1;
    return new Response(JSON.stringify({ choices: [{ message: { content: 'not valid json {' } }] }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  };
  const invalidModelRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'invalid-json-test' },
    headers: { 'x-forwarded-for': 'test-invalid-json' },
    env: { GROQ_API_KEY: 'gsk_mock' }
  });
  check(
    'Groq trả JSON hỏng → không crash ReferenceError: P, retry 2 lần → 502 INVALID_MODEL_RESPONSE',
    invalidModelAttempts === 2 && invalidModelRes.status === 502 && invalidModelRes.data.code === 'INVALID_MODEL_RESPONSE',
    `attempts=${invalidModelAttempts} status=${invalidModelRes.status} code=${invalidModelRes.data.code}`
  );

  // 6. Groq returns HTML/non-JSON body → retries 2x → 502 INVALID_MODEL_RESPONSE
  clearDeepSeekAnalysisCache();
  let htmlAttempts = 0;
  globalThis.fetch = async () => {
    htmlAttempts += 1;
    return new Response('<html><body>502 Bad Gateway</body></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' }
    });
  };
  const htmlRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'html-response-test' },
    headers: { 'x-forwarded-for': 'test-html' },
    env: { GROQ_API_KEY: 'gsk_mock' }
  });
  check(
    'Groq trả HTML/non-JSON → retry 2 lần → 502 INVALID_MODEL_RESPONSE',
    htmlAttempts === 2 && htmlRes.status === 502 && htmlRes.data.code === 'INVALID_MODEL_RESPONSE',
    `attempts=${htmlAttempts} status=${htmlRes.status} code=${htmlRes.data.code}`
  );

  // 7. Groq timeout (AbortError) → retries 2x → 504 AI_TIMEOUT
  clearDeepSeekAnalysisCache();
  let timeoutAttempts = 0;
  globalThis.fetch = async () => {
    timeoutAttempts += 1;
    throw Object.assign(new Error('The operation was aborted'), { name: 'AbortError' });
  };
  const timeoutRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'timeout-test' },
    headers: { 'x-forwarded-for': 'test-timeout' },
    env: { GROQ_API_KEY: 'gsk_mock' }
  });
  check(
    'Groq timeout → retry 2 lần → 504 AI_TIMEOUT',
    timeoutAttempts === 2 && timeoutRes.status === 504 && timeoutRes.data.code === 'AI_TIMEOUT',
    `attempts=${timeoutAttempts} status=${timeoutRes.status} code=${timeoutRes.data.code}`
  );

  // 8. 'auto' resolution + automatic fallback (Groq 402 -> DeepSeek 200, and missing Groq -> DeepSeek)
  check(
    'auto chọn Groq khi có cả Groq & DeepSeek key',
    resolveAnalysisProvider('auto', { GROQ_API_KEY: 'gsk_x', DEEPSEEK_API_KEY: 'sk-x' }) === 'groq'
  );
  check(
    'auto rơi về DeepSeek khi chỉ có DeepSeek key',
    resolveAnalysisProvider('auto', { DEEPSEEK_API_KEY: 'sk-x' }) === 'deepseek'
  );

  clearDeepSeekAnalysisCache();
  const calledUrlsAuto = [];
  globalThis.fetch = async (url) => {
    calledUrlsAuto.push(String(url));
    if (String(url).includes('api.groq.com')) {
      return new Response(JSON.stringify({ error: { message: 'insufficient credits' } }), {
        status: 402,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'Gợi ý ngành từ DeepSeek fallback',
            directAnswer: 'Phù hợp khối kỹ thuật.',
            strengthsEvaluation: 'Toán tốt.',
            risksAndBottlenecks: 'Cần luyện đề.',
            recommendations: [{ majorIndex: 0, name: 'Công nghệ thông tin', category: 'CNTT', whyFit: 'Toán lý tốt', evidence: 'Toán 8.5', nextStep: 'Xem đề án' }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const autoFallbackRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'auto', careerInterests: 'auto-fallback-402-test' },
    headers: { 'x-forwarded-for': 'test-auto-402' },
    env: { GROQ_API_KEY: 'gsk_mock', DEEPSEEK_API_KEY: 'sk_mock' }
  });
  check(
    'aiProvider=auto gặp Groq 402 tự fallback sang DeepSeek 200',
    autoFallbackRes.status === 200 &&
      autoFallbackRes.data.provider === 'deepseek' &&
      calledUrlsAuto.some((u) => u.includes('api.groq.com')) &&
      calledUrlsAuto.some((u) => u.includes('api.deepseek.com')),
    `status=${autoFallbackRes.status} provider=${autoFallbackRes.data.provider}`
  );

  clearDeepSeekAnalysisCache();
  let onlyDeepSeekCalled = false;
  globalThis.fetch = async (url) => {
    onlyDeepSeekCalled = String(url).includes('api.deepseek.com');
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'OK',
            directAnswer: 'OK',
            strengthsEvaluation: 'OK',
            risksAndBottlenecks: 'OK',
            recommendations: [{ majorIndex: 0, name: 'Khoa học máy tính', category: 'CNTT', whyFit: 'OK', evidence: 'OK', nextStep: 'OK' }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const autoNoGroqRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'auto', careerInterests: 'auto-no-groq-test' },
    headers: { 'x-forwarded-for': 'test-auto-ds' },
    env: { DEEPSEEK_API_KEY: 'sk_mock' }
  });
  check(
    'aiProvider=auto thiếu GROQ_API_KEY tự fallback sang DeepSeek',
    autoNoGroqRes.status === 200 && onlyDeepSeekCalled && autoNoGroqRes.data.provider === 'deepseek',
    `status=${autoNoGroqRes.status} provider=${autoNoGroqRes.data.provider}`
  );

  // 9. 400 PROFILE_REQUIRED includes expectedFields
  const emptyProfileRes = await handleDossierAnalysisRequest({
    body: {},
    headers: { 'x-forwarded-for': 'test-empty-profile' },
    env: { GROQ_API_KEY: 'gsk_mock' }
  });
  check(
    '400 PROFILE_REQUIRED trả kèm gợi ý expectedFields',
    emptyProfileRes.status === 400 &&
      emptyProfileRes.data.code === 'PROFILE_REQUIRED' &&
      Array.isArray(emptyProfileRes.data.expectedFields) &&
      emptyProfileRes.data.expectedFields.includes('careerInterests'),
    JSON.stringify(emptyProfileRes.data)
  );

  // 10. Year 2027 preserves verified 2026 evidence in official2026ProgramEvidence.json
  clearDeepSeekAnalysisCache();
  globalThis.fetch = async (_url, options) => {
    const reqBody = JSON.parse(options?.body || '{}');
    const userMsg = String(reqBody?.messages?.find((m) => m.role === 'user')?.content || '');
    const catalogLine = userMsg.split('\n').find((line) => line.startsWith('DANH MỤC TRƯỜNG'));
    const catalog = catalogLine ? JSON.parse(catalogLine.slice(catalogLine.indexOf('['))) : [];
    const verifiedIdx = catalog.findIndex((s) => s?.matchedProgram != null);
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'Gợi ý trường Thanh nhạc 2027',
            summary: 'OK',
            scoreAnalysis: 'Đạt ngưỡng',
            budgetNote: 'Phù hợp',
            schools: [{ schoolIndex: verifiedIdx >= 0 ? verifiedIdx : 0, whyFit: 'Có ngành Thanh nhạc N00 đã đối soát', questionsToVerify: ['Lịch thi năng khiếu'] }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const year2027Res = await handleDossierAnalysisRequest({
    body: {
      analysisType: 'schools',
      academicYear: 2027,
      aiProvider: 'groq',
      studentProfile: {
        major: { codeTT09: '7210205', name: 'Thanh nhạc' },
        selectedCombination: 'N00',
        calculatedSubjectScore: 22,
        scores: { literature: 8 },
        preferredStudyRegion: 'BAC'
      }
    },
    headers: { 'x-forwarded-for': 'test-year-2027' },
    env: { GROQ_API_KEY: 'gsk_mock' }
  });
  const firstSchool2027 = year2027Res.data?.analysis?.recommendedSchools?.[0];
  check(
    'academicYear=2027 giữ nguyên bằng chứng official2026ProgramEvidence (programStatus=VERIFIED, programYear=2026)',
    year2027Res.status === 200 && firstSchool2027?.programStatus === 'VERIFIED' && firstSchool2027?.programYear === 2026,
    JSON.stringify(firstSchool2027 ? { code: firstSchool2027.institutionCode, programStatus: firstSchool2027.programStatus, programYear: firstSchool2027.programYear } : year2027Res.data)
  );

  // 11. handleCounselorStatusRequest with both GROQ_API_KEY and DEEPSEEK_API_KEY
  const statusBoth = handleCounselorStatusRequest({ GROQ_API_KEY: 'gsk_live', DEEPSEEK_API_KEY: 'sk-live' });
  check(
    'handleCounselorStatusRequest trả hasGroqKey=true và provider=groq khi có cả 2 key',
    statusBoth.status === 200 &&
      statusBoth.data.hasGroqKey === true &&
      statusBoth.data.hasDeepSeekKey === true &&
      statusBoth.data.hasServerKey === true &&
      statusBoth.data.provider === 'groq' &&
      statusBoth.data.analysisProvider === 'groq',
    JSON.stringify(statusBoth.data)
  );

  // 12. handleCounselorChatRequest fallback DeepSeek 402 -> Gemini 503 -> Groq 200 (no early Gemini return)
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.includes('api.deepseek.com')) {
      return new Response(JSON.stringify({ error: { message: 'insufficient balance' } }), { status: 402 });
    }
    if (u.includes('generativelanguage.googleapis.com')) {
      return new Response(JSON.stringify({ error: { message: 'overloaded' } }), { status: 503 });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            reply: 'Phản hồi từ Groq fallback',
            quickReplies: ['Xem thêm ngành']
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const chatFallbackRes = await handleCounselorChatRequest({
    body: { message: 'Em thích ngành CNTT' },
    headers: { 'x-forwarded-for': 'test-chat-fallback' },
    env: {
      NEXORA_ANALYSIS_PROVIDER: 'deepseek',
      DEEPSEEK_API_KEY: 'sk-mock',
      GEMINI_API_KEY: 'AIza-mock',
      GROQ_API_KEY: 'gsk-mock'
    }
  });
  check(
    'handleCounselorChatRequest fallback xuyên suốt DeepSeek 402 → Gemini 503 → Groq 200',
    chatFallbackRes.status === 200 && chatFallbackRes.data.provider === 'groq',
    `status=${chatFallbackRes.status} provider=${chatFallbackRes.data.provider}`
  );

  // 13. APIgroq1 / APIgroq2 / APIgroq3 recognition + groqKeyCount + rotation + preferred memory + auto DeepSeek fallback
  resetGroqKeyPoolState();
  check('nhận diện APIgroq1 khi không có GROQ_API_KEY', resolveAnalysisProvider('', { APIgroq1: 'gsk_1' }) === 'groq');
  check('nhận diện APIgroq2 khi không có GROQ_API_KEY', resolveAnalysisProvider('', { APIgroq2: 'gsk_2' }) === 'groq');
  check('nhận diện APIgroq3 khi không có GROQ_API_KEY', resolveAnalysisProvider('', { APIgroq3: 'gsk_3' }) === 'groq');

  const statusPool3 = handleCounselorStatusRequest({
    APIgroq1: 'gsk_1',
    APIgroq2: 'gsk_2',
    APIgroq3: 'gsk_3',
    APIDSK: 'sk-ds'
  });
  check(
    'handleCounselorStatusRequest nhận diện đủ 3 key APIgroq1..3 (groqKeyCount=3, model=openai/gpt-oss-120b)',
    statusPool3.status === 200 &&
      statusPool3.data.hasGroqKey === true &&
      statusPool3.data.groqKeyCount === 3 &&
      statusPool3.data.analysisProvider === 'groq' &&
      statusPool3.data.provider === 'groq' &&
      statusPool3.data.model === 'openai/gpt-oss-120b',
    JSON.stringify(statusPool3.data)
  );

  // 13a. Analysis multi-key rotation + preferred alias memory
  clearDeepSeekAnalysisCache();
  resetGroqKeyPoolState();
  const analyzeAuthSequence = [];
  globalThis.fetch = async (_url, options) => {
    const auth = String(options?.headers?.Authorization || '');
    analyzeAuthSequence.push(auth);
    if (auth === 'Bearer gsk_rate_limited') {
      return new Response(JSON.stringify({ error: { message: 'rate limit exceeded' } }), {
        status: 429,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'Gợi ý ngành từ APIgroq2',
            directAnswer: 'Phù hợp kỹ thuật phần mềm.',
            strengthsEvaluation: 'Toán lý tốt.',
            risksAndBottlenecks: 'Cần thêm tiếng Anh.',
            recommendations: [{ majorIndex: 0, name: 'Công nghệ thông tin', category: 'CNTT', whyFit: 'Hợp logic', evidence: 'Toán 8.5', nextStep: 'Xem đề án' }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };

  const rotateEnv = { APIgroq1: 'gsk_rate_limited', APIgroq2: 'gsk_good', APIgroq3: 'gsk_backup' };
  const rotateRes1 = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'groq-pool-rotate-1' },
    headers: { 'x-forwarded-for': 'test-groq-pool-1' },
    env: rotateEnv
  });
  const rotateRes2 = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'groq-pool-rotate-2' },
    headers: { 'x-forwarded-for': 'test-groq-pool-2' },
    env: rotateEnv
  });
  check(
    'Phân tích xoay vòng APIgroq1 (429) → APIgroq2 (200) và ưu tiên APIgroq2 cho lượt sau',
    rotateRes1.status === 200 &&
      rotateRes1.data.provider === 'groq' &&
      rotateRes2.status === 200 &&
      analyzeAuthSequence[0] === 'Bearer gsk_rate_limited' &&
      analyzeAuthSequence[1] === 'Bearer gsk_good' &&
      analyzeAuthSequence[2] === 'Bearer gsk_good',
    JSON.stringify(analyzeAuthSequence)
  );

  // 13b. Chat multi-key rotation (APIgroq1 401 -> APIgroq2 429 -> APIgroq3 200)
  resetGroqKeyPoolState();
  const chatAuthSequence = [];
  globalThis.fetch = async (_url, options) => {
    const auth = String(options?.headers?.Authorization || '');
    chatAuthSequence.push(auth);
    if (auth === 'Bearer gsk_bad_auth') {
      return new Response(JSON.stringify({ error: { message: 'invalid api key' } }), { status: 401 });
    }
    if (auth === 'Bearer gsk_rate_limited') {
      return new Response(JSON.stringify({ error: { message: 'rate limited' } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            reply: 'Phản hồi chat thành công từ APIgroq3',
            quickReplies: ['Xem điểm chuẩn']
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const chatRotateRes = await handleCounselorChatRequest({
    body: { message: 'Em muốn hỏi ngành CNTT' },
    headers: { 'x-forwarded-for': 'test-chat-groq-pool' },
    env: { APIgroq1: 'gsk_bad_auth', APIgroq2: 'gsk_rate_limited', APIgroq3: 'gsk_ok' }
  });
  check(
    'Chat xoay vòng qua cả 3 key APIgroq1 (401) → APIgroq2 (429) → APIgroq3 (200)',
    chatRotateRes.status === 200 &&
      chatRotateRes.data.provider === 'groq' &&
      chatAuthSequence.length === 3 &&
      chatAuthSequence[0] === 'Bearer gsk_bad_auth' &&
      chatAuthSequence[1] === 'Bearer gsk_rate_limited' &&
      chatAuthSequence[2] === 'Bearer gsk_ok',
    `status=${chatRotateRes.status} seq=${JSON.stringify(chatAuthSequence)}`
  );

  // 13c. All 3 Groq keys return 429 under aiProvider='auto' -> fallback to DeepSeek 200
  clearDeepSeekAnalysisCache();
  resetGroqKeyPoolState();
  const exhaustedCalls = [];
  globalThis.fetch = async (url, options) => {
    const u = String(url);
    const auth = String(options?.headers?.Authorization || '');
    exhaustedCalls.push({ u, auth });
    if (u.includes('api.groq.com')) {
      return new Response(JSON.stringify({ error: { message: 'rate limit' } }), { status: 429 });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'DeepSeek backup khi 3 key Groq hết hạn mức',
            directAnswer: 'Phù hợp khối kỹ thuật.',
            strengthsEvaluation: 'Toán tốt.',
            risksAndBottlenecks: 'Cần ôn thêm.',
            recommendations: [{ majorIndex: 0, name: 'Công nghệ thông tin', category: 'CNTT', whyFit: 'Hợp', evidence: 'Toán 8.5', nextStep: 'Xem trường' }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const exhaustedRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'auto', careerInterests: 'all-groq-429-fallback' },
    headers: { 'x-forwarded-for': 'test-all-groq-exhausted' },
    env: { APIgroq1: 'gsk_1', APIgroq2: 'gsk_2', APIgroq3: 'gsk_3', APIDSK: 'sk-ds-ok' }
  });
  check(
    'aiProvider=auto fallback sang DeepSeek 200 khi cả 3 key Groq đều trả 429',
    exhaustedRes.status === 200 &&
      exhaustedRes.data.provider === 'deepseek' &&
      exhaustedCalls.filter((c) => c.u.includes('api.groq.com')).length === 3 &&
      exhaustedCalls.some((c) => c.u.includes('api.deepseek.com')),
    `status=${exhaustedRes.status} provider=${exhaustedRes.data.provider} calls=${exhaustedCalls.length}`
  );

  // 14. Groq MODEL_NOT_FOUND fallback (llama-3.3-70b-versatile 404 -> openai/gpt-oss-120b 200 with max_completion_tokens & reasoning_effort=low)
  clearDeepSeekAnalysisCache();
  resetGroqKeyPoolState();
  const modelCalls = [];
  globalThis.fetch = async (_url, options) => {
    const reqBody = JSON.parse(options?.body || '{}');
    modelCalls.push(reqBody);
    if (reqBody.model === 'llama-3.3-70b-versatile') {
      return new Response(JSON.stringify({ error: { code: 'model_not_found', message: 'Model does not exist' } }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    return new Response(JSON.stringify({
      choices: [{
        message: {
          content: JSON.stringify({
            headline: 'Gợi ý từ openai/gpt-oss-120b',
            directAnswer: 'Hợp công nghệ thông tin.',
            strengthsEvaluation: 'Toán tốt.',
            risksAndBottlenecks: 'Cần thêm tiếng Anh.',
            recommendations: [{ majorIndex: 0, name: 'Công nghệ thông tin', category: 'CNTT', whyFit: 'Hợp logic', evidence: 'Toán 8.5', nextStep: 'Xem đề án' }]
          })
        }
      }]
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  const modelFallbackRes = await handleDossierAnalysisRequest({
    body: { ...sampleBody, aiProvider: 'groq', careerInterests: 'model-fallback-test' },
    headers: { 'x-forwarded-for': 'test-model-fallback' },
    env: { APIgroq1: 'gsk_ok', GROQ_ADMISSIONS_MODEL: 'llama-3.3-70b-versatile' }
  });
  const secondReq = modelCalls[1] || {};
  check(
    'Groq model_not_found tự fallback sang openai/gpt-oss-120b với max_completion_tokens >= 6144 và reasoning_effort=low',
    modelFallbackRes.status === 200 &&
      modelFallbackRes.data.modelUsed === 'openai/gpt-oss-120b' &&
      modelCalls[0]?.model === 'llama-3.3-70b-versatile' &&
      secondReq.model === 'openai/gpt-oss-120b' &&
      Number(secondReq.max_completion_tokens) >= 6144 &&
      secondReq.reasoning_effort === 'low',
    JSON.stringify({ status: modelFallbackRes.status, modelUsed: modelFallbackRes.data.modelUsed, secondReq: { model: secondReq.model, max_completion_tokens: secondReq.max_completion_tokens, reasoning_effort: secondReq.reasoning_effort } })
  );
  resetGroqKeyPoolState();
} finally {
  globalThis.fetch = origFetch;
  clearDeepSeekAnalysisCache();
  resetGroqKeyPoolState();
}

console.log(failures === 0 ? '\nTẤT CẢ PASS' : `\n${failures} FAIL`);
process.exit(failures === 0 ? 0 : 1);
