/**
 * Accuracy test: 3 tổ hợp hồ sơ → chẩn đoán tự động bằng Groq.
 * Usage: bun --env-file=.env.local scripts/test_diagnosis_accuracy.mjs
 *        bun scripts/test_diagnosis_accuracy.mjs   (Bun tự nạp .env.local)
 */
import { handleDossierAnalysisRequest } from './counselor_backend.mjs';

const cases = [
  {
    id: 'A00 · CNTT',
    expect: ['công nghệ thông tin', 'khoa học máy tính', 'kỹ thuật phần mềm', 'trí tuệ nhân tạo', 'an toàn thông tin', 'khoa học dữ liệu'],
    body: {
      aiProvider: 'groq',
      scores: { math: 9, physics: 8.5, chemistry: 7.5, english: 7 },
      careerInterests: 'lập trình, công nghệ thông tin, trí tuệ nhân tạo, robot',
      careerStrengths: 'tư duy logic, toán tốt, kiên nhẫn debug',
      dominantRiasec: 'IRC',
      riasec: { R: 63, I: 70, A: 32, S: 40, E: 51, C: 54 }
    }
  },
  {
    id: 'B00 · Y Dược',
    expect: ['y khoa', 'y dược', 'dược học', 'răng hàm mặt', 'y tế', 'điều dưỡng', 'xét nghiệm'],
    body: {
      aiProvider: 'groq',
      scores: { math: 8, chemistry: 9, biology: 9, literature: 7 },
      careerInterests: 'chăm sóc sức khỏe, bệnh viện, sinh học, y học',
      careerStrengths: 'ghi nhớ tốt, cẩn thận, chịu được áp lực',
      dominantRiasec: 'ISR',
      riasec: { R: 50, I: 68, A: 30, S: 72, E: 38, C: 55 }
    }
  },
  {
    id: 'C00 · Xã hội/Ngôn ngữ',
    expect: ['ngôn ngữ', 'văn học', 'báo chí', 'quan hệ quốc tế', 'luật', 'tâm lý', 'sư phạm', 'xã hội'],
    body: {
      aiProvider: 'groq',
      scores: { literature: 9, history: 8.5, geography: 8, english: 8 },
      careerInterests: 'viết lách, truyền thông, ngôn ngữ, lịch sử, giảng dạy',
      careerStrengths: 'diễn đạt tốt, đọc hiểu nhanh, thuyết trình',
      dominantRiasec: 'ASE',
      riasec: { R: 28, I: 45, A: 74, S: 70, E: 58, C: 40 }
    }
  }
];

let failures = 0;
const fail = (msg) => { failures += 1; console.log(`   FAIL · ${msg}`); };

for (const testCase of cases) {
  console.log(`\n=== ${testCase.id} ===`);
  const startedAt = Date.now();
  const result = await handleDossierAnalysisRequest({ body: testCase.body, headers: {}, env: process.env });
  const ms = Date.now() - startedAt;

  if (!result.data?.success) {
    fail(`không chạy được: ${result.status} ${result.data?.code} ${String(result.data?.error || '').slice(0, 120)}`);
    continue;
  }

  const analysis = result.data.analysis || {};
  const recs = Array.isArray(analysis.recommendedMajors) ? analysis.recommendedMajors : [];
  console.log(`   provider=${result.data.provider} model=${result.data.modelUsed} ${ms}ms · ${recs.length} ngành gợi ý`);

  if (result.data.provider !== 'groq') fail(`provider phải là groq, nhận ${result.data.provider}`);
  if (recs.length < 5) fail(`chỉ có ${recs.length} ngành (cần ≥ 5)`);

  const names = recs.map(r => String(r.name || '').toLowerCase());
  for (const [index, rec] of recs.entries()) {
    const label = `${index + 1}. ${rec.name}`;
    if (!rec.name) fail(`ngành #${index + 1} không có tên`);
    if (rec.catalogMatch && !/^\d{7}$/.test(String(rec.codeTT09 || ''))) {
      fail(`${label}: catalogMatch=true nhưng mã TT09 không hợp lệ ("${rec.codeTT09}")`);
    }
    if (!rec.whyFit || String(rec.whyFit).length < 20) fail(`${label}: lý do phù hợp quá ngắn`);
  }

  const hitIndex = names.findIndex(name => testCase.expect.some(keyword => name.includes(keyword)));
  if (hitIndex === -1) {
    fail(`không có ngành nào khớp kỳ vọng (${testCase.expect.slice(0, 3).join(', ')}…)`);
  } else {
    console.log(`   khớp kỳ vọng ở Top ${hitIndex + 1}: "${recs[hitIndex].name}"`);
  }

  const matched = recs.filter(r => r.catalogMatch).length;
  console.log(`   ánh xạ danh mục: ${matched}/${recs.length}`);
  recs.slice(0, 6).forEach((rec, index) => {
    console.log(`   ${index + 1}. ${rec.name} · ${rec.codeTT09 || '—'} · ${rec.sector || rec.category || ''}`);
  });
  if (analysis.directAnswer) console.log(`   Kết luận: ${String(analysis.directAnswer).slice(0, 220)}`);
}

console.log(failures === 0 ? '\nTẤT CẢ PASS' : `\n${failures} FAIL`);
process.exit(failures === 0 ? 0 : 1);
