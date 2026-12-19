import type { RequestHandler } from "express";
import {
  RATE_LIMIT_LIMIT_HEADER,
  RATE_LIMIT_REMAINING_HEADER,
} from "../utilities/rate-limit-headers.ts";

const ALLOWED_METHODS = "GET, HEAD, OPTIONS";
const ALLOWED_HEADERS = "Content-Type";
const EXPOSED_HEADERS = `${RATE_LIMIT_LIMIT_HEADER}, ${RATE_LIMIT_REMAINING_HEADER}`;

function normalizeOrigin(origin: string): string {
  return origin.trim().replace(/\/+$/, "");
}

export function createCorsMiddleware(allowedOrigin: string): RequestHandler {
  const normalizedAllowedOrigin = normalizeOrigin(allowedOrigin);

  return (req, res, next) => {
    res.vary("Origin");

    const isAllowedOrigin = req.get("Origin") === normalizedAllowedOrigin;

    if (isAllowedOrigin) {
      res.set("Access-Control-Allow-Origin", normalizedAllowedOrigin);
      res.set("Access-Control-Expose-Headers", EXPOSED_HEADERS);
    }

    if (req.method === "OPTIONS") {
      if (isAllowedOrigin) {
        res.set("Access-Control-Allow-Methods", ALLOWED_METHODS);
        res.set("Access-Control-Allow-Headers", ALLOWED_HEADERS);
      }

      res.sendStatus(204);
      return;
    }

    next();
  };
}
