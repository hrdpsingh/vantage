import { RequestError } from "octokit";
import type { ErrorResponse } from "../../../shared/types/errors";

function notFound(error: string): Response {
  return Response.json({ error } satisfies ErrorResponse, { status: 404 });
}

export function routeNotFound(): Response {
  return notFound("Not found");
}

export function handleError(error: unknown): Response {
  if (error instanceof RequestError && error.status === 404) {
    return notFound("Repository not found");
  }

  throw error;
}
