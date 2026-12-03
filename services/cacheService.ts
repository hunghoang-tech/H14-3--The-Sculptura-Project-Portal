
const CACHE_KEY_PREFIX = 'CN8_2_CACHE_V6_';
const SIX_HOURS_MS = 0; // Disable cache to always fetch latest data

export const setCache = (key: string, data: any) => {
  const cacheObj = {
    timestamp: Date.now(),
    data: data
  };
  localStorage.setItem(CACHE_KEY_PREFIX + key, JSON.stringify(cacheObj));
};

export const getCache = (key: string) => {
  const cached = localStorage.getItem(CACHE_KEY_PREFIX + key);
  if (!cached) return null;

  try {
    const { timestamp, data } = JSON.parse(cached);
    return { data, timestamp };
  } catch (e) {
    return null;
  }
};

export const isCacheStale = (timestamp: number) => {
  return (Date.now() - timestamp) > SIX_HOURS_MS;
};
