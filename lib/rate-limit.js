import { headers } from 'next/headers';
import { q, one } from './db';

const mem = globalThis.__rlMem || (globalThis.__rlMem = new Map());

export function getClientIp(reqHeaders) {
  const h = reqHeaders || headers();
  const xff = h.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return h.get('x-real-ip') || '127.0.0.1';
}

/**
 * Check & increment rate limit (Memory + PostgreSQL persistent fallback).
 * @param {string} bucket - e.g. 'login' or 'review_post'
 * @param {string} ip - client IP address
 * @param {number} maxHits - max allowed requests in window
 * @param {number} windowSec - window duration in seconds
 * @returns {Promise<{ allowed: boolean, remaining: number, retryAfterSec: number }>}
 */
export async function checkRateLimit(bucket, ip, maxHits, windowSec) {
  const now = Date.now();
  const windowMs = windowSec * 1000;
  const rlKey = `${bucket}:${ip}`;

  // 1. Fast in-memory check
  const local = mem.get(rlKey);
  if (local && local.resetAt > now && local.hits >= maxHits) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSec: Math.ceil((local.resetAt - now) / 1000),
    };
  }

  // 2. Persistent PostgreSQL rate limit check across serverless instances
  try {
    const row = await one('SELECT hits, reset_at FROM rate_limits WHERE rl_key = $1', [rlKey]);
    const resetAt = row ? Number(row.reset_at) : 0;

    if (!row || resetAt <= now) {
      const nextReset = now + windowMs;
      await q(
        `INSERT INTO rate_limits (rl_key, hits, reset_at) VALUES ($1, 1, $2)
         ON CONFLICT (rl_key) DO UPDATE SET hits = 1, reset_at = $2`,
        [rlKey, nextReset]
      );
      mem.set(rlKey, { hits: 1, resetAt: nextReset });
      return { allowed: true, remaining: maxHits - 1, retryAfterSec: 0 };
    }

    const nextHits = Number(row.hits) + 1;
    await q('UPDATE rate_limits SET hits = $1 WHERE rl_key = $2', [nextHits, rlKey]);
    mem.set(rlKey, { hits: nextHits, resetAt });

    if (nextHits > maxHits) {
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.max(1, Math.ceil((resetAt - now) / 1000)),
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, maxHits - nextHits),
      retryAfterSec: 0,
    };
  } catch {
    // Fallback to in-memory if DB query fails transiently
    const nextReset = local && local.resetAt > now ? local.resetAt : now + windowMs;
    const nextHits = local && local.resetAt > now ? local.hits + 1 : 1;
    mem.set(rlKey, { hits: nextHits, resetAt: nextReset });
    return {
      allowed: nextHits <= maxHits,
      remaining: Math.max(0, maxHits - nextHits),
      retryAfterSec: nextHits <= maxHits ? 0 : Math.ceil((nextReset - now) / 1000),
    };
  }
}

export async function clearRateLimit(bucket, ip) {
  const rlKey = `${bucket}:${ip}`;
  mem.delete(rlKey);
  try {
    await q('DELETE FROM rate_limits WHERE rl_key = $1', [rlKey]);
  } catch {}
}
