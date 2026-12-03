import fs from 'node:fs';
import path from 'node:path';
import auditedInstitutionsJson from '../../src/data/audited_dist/02_institutions.json' with { type: 'json' };
import {
  researchSchoolCampusLife as staticResearchSchoolCampusLife,
  researchSchoolProfile as staticResearchSchoolProfile
} from '../../scripts/school_profile_research.mjs';
import { getInstitutionPolicyByCode } from '../../src/data/institutionPolicyDirectory.js';

export const maxDuration = 60;

type ApiReq = {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  socket?: { remoteAddress?: string };
};
type ApiRes = {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => { json: (data: unknown) => unknown };
};

function getInstitutionsList(): unknown[] {
  if (Array.isArray(auditedInstitutionsJson) && auditedInstitutionsJson.length > 0) {
    return auditedInstitutionsJson;
  }
  const candidates = [
    path.join(process.cwd(), 'src/data/audited_dist/02_institutions.json')
  ];
  for (const filePath of candidates) {
    if (fs.existsSync(filePath)) {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
  }
  return [];
}

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const rawSize = typeof req.body === 'string' ? req.body.length : JSON.stringify(req.body || '').length;
    if (rawSize > 100_000) {
      return res.status(413).json({ success: false, error: 'Payload quá lớn (tối đa 100KB).' });
    }
    const body = typeof req.body === 'string'
      ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })()
      : (req.body || {});
    const forwarded = req.headers?.['x-forwarded-for'];
    const clientKey = (Array.isArray(forwarded) ? forwarded[0] : forwarded || req.socket?.remoteAddress || 'vercel-client').toString();

    const mode = String((body as { mode?: unknown })?.mode || '').trim().toLowerCase();
    const researchFn =
      mode === 'campus_life'
        ? (typeof staticResearchSchoolCampusLife === 'function'
            ? staticResearchSchoolCampusLife
            : (await import('../../scripts/school_profile_research.mjs')).researchSchoolCampusLife)
        : (typeof staticResearchSchoolProfile === 'function'
            ? staticResearchSchoolProfile
            : (await import('../../scripts/school_profile_research.mjs')).researchSchoolProfile);

    const rawHeaderKey = req.headers?.['x-deepseek-api-key'];
    const clientDeepSeekKey = (Array.isArray(rawHeaderKey) ? rawHeaderKey[0] : rawHeaderKey || '').toString().trim();

    const result = await researchFn({
      body,
      clientKey,
      clientDeepSeekKey,
      env: process.env,
      loadInstitutions: async () => getInstitutionsList(),
      loadPolicy: async (institutionCode: string) => getInstitutionPolicyByCode(institutionCode)
    });

    for (const [name, value] of Object.entries(result.headers || {})) {
      res.setHeader(name, String(value));
    }
    return res.status(result.status).json(result.body);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn('[Vercel research-school-profile]', message);
    return res.status(500).json({
      success: false,
      error: 'Không thể xử lý yêu cầu tra cứu trường lúc này.',
      detail: message.slice(0, 180)
    });
  }
}
