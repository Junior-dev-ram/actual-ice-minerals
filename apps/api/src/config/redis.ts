import { Redis as UpstashRedis } from '@upstash/redis';
import { env } from './env';

export class RedisClientWrapper {
  private static instance: RedisClientWrapper;
  public upstash: UpstashRedis | null = null;

  private constructor() {
    if (env.UPSTASH_REDIS_REST_URL && env.UPSTASH_REDIS_REST_TOKEN) {
      this.upstash = new UpstashRedis({
        url: env.UPSTASH_REDIS_REST_URL,
        token: env.UPSTASH_REDIS_REST_TOKEN,
      });
      console.log('⚡ [UPSTASH REDIS] Connected to Upstash Serverless Redis');
    }
  }

  public static getInstance(): RedisClientWrapper {
    if (!RedisClientWrapper.instance) {
      RedisClientWrapper.instance = new RedisClientWrapper();
    }
    return RedisClientWrapper.instance;
  }

  /**
   * Set key with optional TTL in seconds
   */
  async set(key: string, value: any, ttlSeconds?: number): Promise<void> {
    if (this.upstash) {
      if (ttlSeconds) {
        await this.upstash.set(key, value, { ex: ttlSeconds });
      } else {
        await this.upstash.set(key, value);
      }
    }
  }

  /**
   * Get value by key
   */
  async get<T = any>(key: string): Promise<T | null> {
    if (this.upstash) {
      return await this.upstash.get<T>(key);
    }
    return null;
  }

  /**
   * Delete key
   */
  async del(key: string): Promise<void> {
    if (this.upstash) {
      await this.upstash.del(key);
    }
  }

  /**
   * Increment key value
   */
  async incr(key: string): Promise<number> {
    if (this.upstash) {
      return await this.upstash.incr(key);
    }
    return 1;
  }
}

export const redisService = RedisClientWrapper.getInstance();
