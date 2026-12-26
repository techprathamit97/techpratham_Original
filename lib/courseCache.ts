/* ===============================
   COURSE FETCH-GROUPED CACHE UTILITY
================================ */

// The cache store lives on `globalThis` instead of in a module-level variable.
// A module-level `let` is NOT a reliable singleton in Next.js: dev hot-reloads
// wipe it, and the App-Router route handlers that call clearFetchGroupedCache()
// can load a different copy of this module than lib/homeData reads from — so
// writes and reads hit different variables and the cache appears to "not work".
// Pinning the store to globalThis makes it one shared instance everywhere.

type CacheStore = { cachedData: any[] | null; lastFetchTime: number };

const g = globalThis as unknown as { _courseCache?: CacheStore };

const store: CacheStore =
  g._courseCache ?? (g._courseCache = { cachedData: null, lastFetchTime: 0 });

// Cache TTL → 30 seconds (reduced for admin updates)
export const CACHE_TTL = 30 * 1000;

// Function to clear the fetch-grouped cache
export function clearFetchGroupedCache(): void {
  store.cachedData = null;
  store.lastFetchTime = 0;
}

// Get cached data if valid
export function getCachedData(): any[] | null {
  const now = Date.now();
  if (store.cachedData && now - store.lastFetchTime < CACHE_TTL) {
    return store.cachedData;
  }
  return null;
}

// Set cached data
export function setCachedData(data: any[]): void {
  store.cachedData = data;
  store.lastFetchTime = Date.now();
}

// Get cache status
export function getCacheStatus() {
  return {
    cachedData: store.cachedData,
    lastFetchTime: store.lastFetchTime,
    CACHE_TTL,
  };
}
