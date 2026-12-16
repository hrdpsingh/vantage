import type { RequestHandler } from "express";
import { MILLISECONDS_PER_SECOND } from "../utilities/time.ts";

const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 60;
const DEFAULT_RATE_LIMIT_WINDOW_MS = 60 * MILLISECONDS_PER_SECOND;
export const TOO_MANY_REQUESTS_MESSAGE = "Too many requests";

export interface RateLimiterOptions {
  maxRequests?: number;
  windowMs?: number;
}

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function pruneExpiredEntries(clients: Map<string, RateLimitEntry>, now: number): void {
  for (const [key, entry] of clients) {
    if (now < entry.resetAt) {
      break;
    }
    clients.delete(key);
  }
}

export function createRateLimiter(options: RateLimiterOptions = {}): RequestHandler {
  const maxRequests = options.maxRequests ?? DEFAULT_RATE_LIMIT_MAX_REQUESTS;
  const windowMs = options.windowMs ?? DEFAULT_RATE_LIMIT_WINDOW_MS;
  const clients = new Map<string, RateLimitEntry>();

  return (req, res, next) => {
    const key = req.ip ?? "unknown";
    const now = Date.now();
    pruneExpiredEntries(clients, now);

    const entry = clients.get(key);

    if (!entry || now >= entry.resetAt) {
      clients.delete(key);
      clients.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    if (entry.count >= maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((entry.resetAt - now) / MILLISECONDS_PER_SECOND),
      );
      res
        .status(429)
        .set("Retry-After", String(retryAfterSeconds))
        .json({ error: TOO_MANY_REQUESTS_MESSAGE });
      return;
    }

    entry.count += 1;
    next();
  };
}
