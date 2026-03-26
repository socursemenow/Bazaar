import Redis from "ioredis";

export let redisClient;

// No-op fallback used when Redis is unavailable
const fallback = {
  get: async () => null,
  set: async () => null,
  del: async () => null,
};

export const connectRedis = async () => {
  const url = process.env.UPSTASH_REDIS_URL;

  // Skip if still placeholder or missing
  if (!url || url === "redis://localhost:6379") {
    console.warn("⚠️  Redis skipped (no URL set) — using in-memory fallback");
    redisClient = fallback;
    return;
  }

  try {
    redisClient = new Redis(url, {
      maxRetriesPerRequest: 1,
      lazyConnect: true,
      enableOfflineQueue: false,
    });

    // Suppress unhandled error events
    redisClient.on("error", (err) => {
      console.warn("⚠️  Redis error (non-fatal):", err.message);
    });

    await redisClient.connect();
    console.log("✅ Redis connected (Upstash)");
  } catch (err) {
    console.warn("⚠️  Redis unavailable — using in-memory fallback");
    redisClient = fallback;
  }
};