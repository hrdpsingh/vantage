import type { RequestHandler } from "express";

const RATE_LIMIT_MAX_REQUESTS = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;
const TOO_MANY_REQUESTS_MESSAGE = "Too many requests";

interface RateLimitEntry {
	count: number;
	resetAt: number;
}

export function createRateLimiter(): RequestHandler {
	const clients = new Map<string, RateLimitEntry>();

	return (req, res, next) => {
		const key = req.ip ?? "unknown";
		const now = Date.now();
		const entry = clients.get(key);

		if (!entry || now >= entry.resetAt) {
			clients.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
			next();
			return;
		}

		if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
			const retryAfterSeconds = Math.max(
				1,
				Math.ceil((entry.resetAt - now) / 1000),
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
