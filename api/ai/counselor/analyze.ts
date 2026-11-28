import { handleDossierAnalysisRequest } from '../../../scripts/counselor_backend.mjs';

export const maxDuration = 60;

type ApiReq = { method?: string; body?: unknown; headers?: Record<string, string | string[] | undefined> };
type ApiRes = { status: (code: number) => { json: (data: unknown) => unknown } };

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const result = await handleDossierAnalysisRequest({
      body: req.body,
      headers: req.headers,
      env: process.env
    });
    return res.status(result.status).json(result.data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Lỗi xử lý phân tích hồ sơ AI';
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      error: message
    });
  }
}
