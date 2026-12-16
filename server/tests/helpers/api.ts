import request, { type Response } from "supertest";
import { expect } from "vitest";
import { createApp } from "../../src/app.ts";
import { REPOSITORY_NOT_FOUND_MESSAGE } from "../../src/models/repository.ts";

const JSON_CONTENT_TYPE_PATTERN = /application\/json/;
const NON_EMPTY_STRING_PATTERN = /\S/;
const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/;

export function createRepositoryClient(): (path: string) => Promise<Response> {
  const isolatedApp = createApp();
  return (path: string) => request(isolatedApp).get(path);
}

export const getRepositoryEndpoint = createRepositoryClient();

export function expectJsonResponse(response: Response, status: number, body: unknown): void {
  expect(response.status).toBe(status);
  expect(response.headers["content-type"]).toMatch(JSON_CONTENT_TYPE_PATTERN);
  expect(response.body).toEqual(body);
}

export function expectOkJsonResponse(response: Response, body: unknown): void {
  expectJsonResponse(response, 200, body);
}

function expectErrorJsonResponse(response: Response, status: number): void {
  expectJsonResponse(response, status, {
    error: expect.stringMatching(NON_EMPTY_STRING_PATTERN),
  });
}

export function expectRepositoryNotFoundResponse(response: Response): void {
  expectJsonResponse(response, 404, { error: REPOSITORY_NOT_FOUND_MESSAGE });
}

export function expectBadRequestJsonResponse(response: Response): void {
  expectErrorJsonResponse(response, 400);
}

export function expectTooManyRequestsJsonResponse(
  response: Response,
  maxRetryAfterSeconds: number,
): void {
  expectErrorJsonResponse(response, 429);

  const retryAfter = response.headers["retry-after"];
  expect(retryAfter).toMatch(POSITIVE_INTEGER_PATTERN);
  expect(Number(retryAfter)).toBeLessThanOrEqual(maxRetryAfterSeconds);
}
