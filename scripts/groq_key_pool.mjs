/**
 * Shared Groq API key pool with deduplication, preferred-alias memory,
 * model fallback, and automatic failover across GROQ_API_KEY and Vercel multi-key
 * aliases (APIgroq1, APIgroq2, APIgroq3, etc.).
 *
 * Security rule: NEVER log or expose raw key values; only use alias names.
 */

export const GROQ_ENV_KEY_NAMES = Object.freeze([
  'GROQ_API_KEY',
  'APIgroq1',
  'APIgroq2',
  'APIgroq3',
  'APIgroq4',
  'APIgroq5',
  'GROQ_API_KEY_1',
  'GROQ_API_KEY_2',
  'GROQ_API_KEY_3',
  'GROQ_API_KEY_4',
  'GROQ_API_KEY_5',
  'APIGROQ1',
  'APIGROQ2',
  'APIGROQ3',
  'APIGROQ4',
  'APIGROQ5'
]);

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-120b';
export const GROQ_MODEL_FALLBACKS = Object.freeze(['openai/gpt-oss-120b', 'openai/gpt-oss-20b']);

const ROTATABLE_STATUS_CODES = new Set([401, 402, 403, 408, 429, 500, 502, 503, 504]);

let preferredGroqAlias = '';
let preferredGroqModel = '';

function cleanKeyValue(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim()
    .slice(0, 500);
}

/**
 * Returns deduplicated `{ alias, key }` entries ordered by priority,
 * with `preferredGroqAlias` (if active in `env`) promoted to index 0.
 */
export function getGroqKeyEntries(env = process.env) {
  const entries = [];
  const seenKeys = new Set();

  for (const alias of GROQ_ENV_KEY_NAMES) {
    const key = cleanKeyValue(env?.[alias]);
    if (!key || seenKeys.has(key)) continue;
    seenKeys.add(key);
    entries.push({ alias, key });
  }

  if (preferredGroqAlias && entries.length > 1) {
    const preferredIdx = entries.findIndex((entry) => entry.alias === preferredGroqAlias);
    if (preferredIdx > 0) {
      const [preferred] = entries.splice(preferredIdx, 1);
      entries.unshift(preferred);
    }
  }

  return entries;
}

export function getPrimaryGroqKey(env = process.env) {
  return getGroqKeyEntries(env)[0]?.key || '';
}

export function hasAnyGroqKey(env = process.env) {
  return getGroqKeyEntries(env).length > 0;
}

export function markPreferredGroqKeyAlias(alias) {
  preferredGroqAlias = typeof alias === 'string' ? alias : '';
}

export function markPreferredGroqModel(model) {
  if (typeof model === 'string' && model.trim()) {
    preferredGroqModel = model.trim();
  }
}

export function getGroqModelCandidates(explicitModel = '') {
  const candidates = [];
  const seen = new Set();
  for (const model of [explicitModel, preferredGroqModel, ...GROQ_MODEL_FALLBACKS]) {
    const cleaned = typeof model === 'string' ? model.trim() : '';
    if (!cleaned || seen.has(cleaned)) continue;
    seen.add(cleaned);
    candidates.push(cleaned);
  }
  return candidates;
}

export function isGroqModelUnavailable(errorOrStatus, codeOrMessage = '') {
  const status = typeof errorOrStatus === 'number'
    ? errorOrStatus
    : Number(errorOrStatus?.status);
  if (status === 404) return true;
  if (status !== 400) return false;
  const combined = [
    codeOrMessage,
    typeof errorOrStatus === 'object' && errorOrStatus ? errorOrStatus.upstreamCode : '',
    typeof errorOrStatus === 'object' && errorOrStatus ? errorOrStatus.code : '',
    typeof errorOrStatus === 'object' && errorOrStatus ? errorOrStatus.message : ''
  ]
    .filter(Boolean)
    .join(' ');
  return /model_not_found|model_decommissioned|decommissioned|does not exist|not found/i.test(combined);
}

export function buildGroqChatPayload({
  model,
  messages,
  temperature = 0.25,
  maxTokens = 2800,
  responseFormat = { type: 'json_object' }
}) {
  const base = {
    model,
    messages,
    temperature,
    ...(responseFormat ? { response_format: responseFormat } : {})
  };
  if (String(model || '').startsWith('openai/gpt-oss')) {
    return {
      ...base,
      max_completion_tokens: Math.max(maxTokens >= 2800 ? 6144 : 4096, Number(maxTokens) || 4096),
      reasoning_effort: 'low'
    };
  }
  return {
    ...base,
    max_tokens: maxTokens
  };
}

export function resetGroqKeyPoolState() {
  preferredGroqAlias = '';
  preferredGroqModel = '';
}

/**
 * Determines whether a Groq request failure warrants rotating to the next key.
 * Accepts an HTTP status number or an Error / response metadata object.
 */
export function shouldRotateGroqKey(errorOrStatus) {
  if (typeof errorOrStatus === 'number') {
    return ROTATABLE_STATUS_CODES.has(errorOrStatus);
  }
  if (!errorOrStatus || typeof errorOrStatus !== 'object') {
    return false;
  }

  const status = Number(errorOrStatus.status);
  if (Number.isFinite(status) && status > 0) {
    return ROTATABLE_STATUS_CODES.has(status);
  }

  const name = String(errorOrStatus.name || '');
  const message = String(errorOrStatus.message || '');
  const code = String(errorOrStatus.code || '');

  return (
    name === 'AbortError' ||
    name === 'TimeoutError' ||
    code === 'TIMEOUT' ||
    code === 'NETWORK_ERROR' ||
    /timeout|aborted|fetch failed|network|econnreset|enotfound|etimedout/i.test(message)
  );
}
