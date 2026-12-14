import request, { type Response } from "supertest";
import { expect } from "vitest";
import { createApp } from "../../src/app.ts";

const JSON_CONTENT_TYPE_PATTERN = /application\/json/;
const app = createApp();

export function getRepositoryEndpoint(path: string): Promise<Response> {
	return request(app).get(path);
}

export function expectJsonResponse(
	response: Response,
	status: number,
	body: unknown,
): void {
	expect(response.status).toBe(status);
	expect(response.headers["content-type"]).toMatch(JSON_CONTENT_TYPE_PATTERN);
	expect(response.body).toEqual(body);
}

export function expectOkJsonResponse(response: Response, body: unknown): void {
	expectJsonResponse(response, 200, body);
}

export function expectRepositoryNotFoundResponse(response: Response): void {
	expectJsonResponse(response, 404, { error: "Repository not found" });
}

export function expectBadRequestJsonResponse(response: Response): void {
	expectJsonResponse(response, 400, { error: expect.stringMatching(/\S/) });
}
