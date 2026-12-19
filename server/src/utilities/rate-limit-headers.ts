import type { Response } from "express";
import type { GitHubRateLimit } from "../models/repository.ts";

export const RATE_LIMIT_LIMIT_HEADER = "X-RateLimit-Limit";
export const RATE_LIMIT_REMAINING_HEADER = "X-RateLimit-Remaining";

export function setRateLimitHeaders(res: Response, rateLimit?: GitHubRateLimit): void {
  if (!rateLimit) {
    return;
  }

  res.set(RATE_LIMIT_LIMIT_HEADER, rateLimit.limit);
  res.set(RATE_LIMIT_REMAINING_HEADER, rateLimit.remaining);
}
