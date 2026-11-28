// Fetches official Warframe item artwork from api.warframestat.us with localStorage caching
// and a concurrency-limited queue so 190+ items load smoothly without rate-limiting.
const CACHE_KEY = 'wf_bank_image_cache_v1';
const CDN_BASE = 'https://cdn.warframestat.us/img/';
const MAX_CONCURRENT = 6;

interface ImageCache {
  [normalizedName: string]: string | null;
}

let memoryCache: ImageCache | null = null;
const inFlight = new Map<string, Promise<string | null>>();

let activeRequests = 0;
const waitQueue: Array<() => void> = [];

function acquireSlot(): Promise<void> {
  if (activeRequests < MAX_CONCURRENT) {
    activeRequests++;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    waitQueue.push(() => {
      activeRequests++;
      resolve();
    });
  });
}

function releaseSlot() {
  activeRequests--;
  const next = waitQueue.shift();
  if (next) next();
}

function loadCache(): ImageCache {
  if (memoryCache) return memoryCache;
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    memoryCache = raw ? (JSON.parse(raw) as ImageCache) : {};
  } catch {
    memoryCache = {};
  }
  return memoryCache;
}

function saveCache() {
  if (!memoryCache) return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(memoryCache));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeName(name: string): string {
  return name.trim().toLowerCase();
}

export function getCachedImageUrl(name: string): string | null | undefined {
  const cache = loadCache();
  const key = normalizeName(name);
  if (key in cache) return cache[key];
  return undefined;
}

const SEARCH_ALIASES: Record<string, string> = {
  'kavasa prime': 'Kavasa Prime Kubrow Collar',
};

export async function fetchWarframeImage(name: string): Promise<string | null> {
  const key = normalizeName(name);
  const cache = loadCache();

  if (key in cache) {
    return cache[key];
  }

  if (inFlight.has(key)) {
    return inFlight.get(key)!;
  }

  const searchQuery = SEARCH_ALIASES[key] || name.trim();

  const promise = (async () => {
    await acquireSlot();
    try {
      const url = `https://api.warframestat.us/items/search/${encodeURIComponent(searchQuery)}?only=name,imageName`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const results = (await res.json()) as Array<{
        name?: string;
        imageName?: string;
      }>;

      if (Array.isArray(results) && results.length > 0) {
        const exact =
          results.find(
            (r) =>
              r.name?.toLowerCase() === key ||
              r.name?.toLowerCase() === searchQuery.toLowerCase()
          ) || results.find((r) => Boolean(r.imageName));

        if (exact?.imageName) {
          const imgUrl = `${CDN_BASE}${exact.imageName}`;
          cache[key] = imgUrl;
          saveCache();
          return imgUrl;
        }
      }

      cache[key] = null;
      saveCache();
      return null;
    } catch {
      return null;
    } finally {
      releaseSlot();
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}
