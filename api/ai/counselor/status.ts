import { handleCounselorStatusRequest } from '../../../scripts/counselor_backend.mjs';

export const maxDuration = 60;

type ApiRes = { status: (code: number) => { json: (data: unknown) => unknown } };

export default async function handler(req: { method?: string }, res: ApiRes) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, error: 'Method Not Allowed' });
  }

  try {
    const result = handleCounselorStatusRequest(process.env);
    return res.status(result.status).json(result.data);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Lỗi kiểm tra trạng thái AI';
    return res.status(500).json({
      success: false,
      code: 'SERVER_ERROR',
      error: message
    });
  }
}
