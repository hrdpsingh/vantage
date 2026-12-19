import type { ErrorRequestHandler } from "express";
import { RepositoryNotFoundError } from "../models/repository.ts";
import { setRateLimitHeaders } from "../utilities/rate-limit-headers.ts";

export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err instanceof RepositoryNotFoundError) {
    setRateLimitHeaders(res, err.rateLimit);
    res.status(404).json({ error: err.message });
    return;
  }

  next(err);
};
