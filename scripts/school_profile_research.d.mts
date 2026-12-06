export interface ResearchHandlerResponse<T = Record<string, unknown>> {
  status: number;
  headers?: Record<string, string>;
  body: T;
}

export function sanitizeYouTubeUrl(rawUrl: unknown): string;

export function researchSchoolProfile(params?: {
  body?: Record<string, unknown>;
  clientKey?: string;
  clientDeepSeekKey?: string;
  env?: Record<string, string | undefined>;
  loadInstitutions?: () => Promise<unknown[]>;
  loadPolicy?: (institutionCode: string) => Promise<unknown>;
  fetchImpl?: typeof fetch;
}): Promise<ResearchHandlerResponse>;

export function researchSchoolCampusLife(params?: {
  body?: Record<string, unknown>;
  clientKey?: string;
  clientDeepSeekKey?: string;
  env?: Record<string, string | undefined>;
  loadInstitutions?: () => Promise<unknown[]>;
  loadPolicy?: (institutionCode: string) => Promise<unknown>;
  fetchImpl?: typeof fetch;
}): Promise<ResearchHandlerResponse>;
