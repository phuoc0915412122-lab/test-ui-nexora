/**
 * Shared Groq API key pool with deduplication, preferred-alias memory,
 * and automatic failover across GROQ_API_KEY and Vercel multi-key aliases
 * (APIgroq1, APIgroq2, APIgroq3, etc.).
 *
 * Security rule: NEVER log or expose raw key values; only use alias names.
 */

export const GROQ_ENV_KEY_NAMES = Object.freeze([
  'GROQ_API_KEY',
  'APIgroq1',
  'APIgroq2',
  'APIgroq3',
  'GROQ_API_KEY_1',
  'GROQ_API_KEY_2',
  'GROQ_API_KEY_3',
  'APIGROQ1',
  'APIGROQ2',
  'APIGROQ3'
]);

const ROTATABLE_STATUS_CODES = new Set([401, 402, 403, 408, 429, 500, 502, 503, 504]);

let preferredGroqAlias = '';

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

export function resetGroqKeyPoolState() {
  preferredGroqAlias = '';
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
