/** Remove pre-v7 generic caches without deleting public offline pack storage. */
export async function clearLegacyPrivateCaches(): Promise<void> {
  try {
    for (const key of ['exegesis_trivia_badges', 'exegesis_trivia_leaderboard', 'exegesis_daily_challenge']) {
      localStorage.removeItem(key);
    }
  } catch { /* Local storage can be disabled independently of CacheStorage. */ }
  try {
    for (const key of ['exegesis_trivia_state', 'exegesis_trivia_start_mode', 'exegesis_daily_session']) {
      sessionStorage.removeItem(key);
    }
  } catch { /* Session storage may also be unavailable. */ }
  if (!('caches' in globalThis)) return;
  try {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => /^exegesis-api-/.test(key) || /^exegesis-(?:static-)?v[1-6]$/.test(key))
      .map(key => caches.delete(key)));
  } catch {
    // Storage can be disabled by the browser. Authentication must still clear.
  }
}
