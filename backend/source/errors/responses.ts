import type { ErrorResponse } from "../../../shared/types/error";

export function notFound(message: string): Response {
  return Response.json({ message } satisfies ErrorResponse, { status: 404 });
}
