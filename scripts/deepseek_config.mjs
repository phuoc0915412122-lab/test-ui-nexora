/**
 * Resolves the DeepSeek API key for server-side handlers from environment variables only.
 */
export function resolveServerDeepSeekKey(env = process.env) {
  for (const name of ['APIKDS', 'APIDSK', 'DEEPSEEK_API_KEY', 'DAMINFINITE', 'DAMINFINiTE']) {
    const value = env?.[name];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return '';
}
