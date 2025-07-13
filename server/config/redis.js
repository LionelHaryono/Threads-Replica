// server/config/redis.js - DISABLED REDIS CACHE
// Redis cache is disabled - all cache functions return immediately

// Mock Redis object - no actual Redis connection
const redis = {
  ping: () => Promise.resolve("PONG"),
  setex: () => Promise.resolve("OK"),
  get: () => Promise.resolve(null),
  del: () => Promise.resolve(1),
  keys: () => Promise.resolve([]),
};

// Disabled cache functions - they do nothing but log
export const setCache = async (key, value, expiration = 3600) => {
  // Cache disabled - just log
  console.log(`🚫 Cache disabled - would set key: ${key}`);
  return Promise.resolve();
};

export const getCache = async (key) => {
  // Cache disabled - always return null (cache miss)
  console.log(`🚫 Cache disabled - cache miss for key: ${key}`);
  return null;
};

export const deleteCache = async (key) => {
  // Cache disabled - just log
  console.log(`🚫 Cache disabled - would delete key: ${key}`);
  return Promise.resolve();
};

export const deleteCachePattern = async (pattern) => {
  // Cache disabled - just log
  console.log(`🚫 Cache disabled - would delete pattern: ${pattern}`);
  return Promise.resolve();
};

export const connectRedis = async () => {
  // No Redis connection needed
  console.log("🚫 Redis cache is DISABLED - running without cache");
  return Promise.resolve();
};

export default redis;
