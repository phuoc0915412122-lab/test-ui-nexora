export interface CounselorBackendResponse<T = Record<string, unknown>> {
  status: number;
  data: T;
}

export function handleCounselorStatusRequest(
  env?: Record<string, string | undefined>
): CounselorBackendResponse;

export function handleCounselorChatRequest(params: {
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  env?: Record<string, string | undefined>;
}): Promise<CounselorBackendResponse>;

export function handleDossierAnalysisRequest(params: {
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
  env?: Record<string, string | undefined>;
}): Promise<CounselorBackendResponse>;
