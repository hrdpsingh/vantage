import { execFile } from "node:child_process";
import { readFile, rm } from "node:fs/promises";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
	repositoryCommitActivitySchema,
	repositoryCommitFrequencySchema,
	repositoryContributorsSchema,
	repositoryHealthSchema,
	repositoryLanguagesSchema,
	repositoryOverviewSchema,
} from "../../src/models/repository.ts";

const execFileAsync = promisify(execFile);

const SERVER_DIR = resolve(import.meta.dirname, "../..");
const PROJECT_ROOT = resolve(SERVER_DIR, "..");
const OPENAPI_OUTPUT_PATH = resolve(PROJECT_ROOT, "openapi.json");
const OPENAPI_VERSION_PATTERN = /^3\.\d+\.\d+$/;
const ERROR_STATUS_CODES = ["400", "404", "429"] as const;

const REPOSITORY_ENDPOINTS = [
	{
		path: "/{owner}/{repository}/overview",
		expectedProperties: Object.keys(repositoryOverviewSchema.shape),
	},
	{
		path: "/{owner}/{repository}/languages",
		expectedProperties: Object.keys(repositoryLanguagesSchema.shape),
	},
	{
		path: "/{owner}/{repository}/commits/frequency",
		expectedProperties: Object.keys(repositoryCommitFrequencySchema.shape),
	},
	{
		path: "/{owner}/{repository}/commits/activity",
		expectedProperties: Object.keys(repositoryCommitActivitySchema.shape),
	},
	{
		path: "/{owner}/{repository}/health",
		expectedProperties: Object.keys(repositoryHealthSchema.shape),
	},
	{
		path: "/{owner}/{repository}/contributors",
		expectedProperties: Object.keys(repositoryContributorsSchema.shape),
	},
] as const;

type JsonObject = Record<string, unknown>;

function isJsonObject(value: unknown): value is JsonObject {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function expectJsonObject(value: unknown, label: string): JsonObject {
	expect(isJsonObject(value), `Expected ${label} to be an object`).toBe(true);
	if (!isJsonObject(value)) {
		throw new Error(`Expected ${label} to be an object`);
	}

	return value;
}

function resolveRef(document: JsonObject, value: unknown): JsonObject {
	const object = expectJsonObject(value, "OpenAPI object");

	const ref = object.$ref;
	if (typeof ref !== "string") {
		return object;
	}

	if (!ref.startsWith("#/")) {
		throw new Error(`Unsupported OpenAPI $ref: ${ref}`);
	}

	const segments = ref
		.slice(2)
		.split("/")
		.map((segment) => segment.replaceAll("~1", "/").replaceAll("~0", "~"));

	let current: unknown = document;
	for (const segment of segments) {
		if (!isJsonObject(current) || !(segment in current)) {
			throw new Error(`Unresolved OpenAPI $ref: ${ref}`);
		}
		current = current[segment];
	}

	return resolveRef(document, current);
}

function getJsonResponseSchema(
	document: JsonObject,
	operation: JsonObject,
	statusCode: string,
): JsonObject {
	const responses = expectJsonObject(
		operation.responses,
		"operation.responses",
	);
	const response = resolveRef(document, responses[statusCode]);
	const content = expectJsonObject(
		response.content,
		`${statusCode} response content`,
	);
	const jsonMedia = expectJsonObject(
		content["application/json"],
		`${statusCode} application/json content`,
	);

	return resolveRef(document, jsonMedia.schema);
}

function expectRepositoryPathParameters(
	document: JsonObject,
	pathItem: JsonObject,
	operation: JsonObject,
): void {
	const rawParameters = [
		...(Array.isArray(pathItem.parameters) ? pathItem.parameters : []),
		...(Array.isArray(operation.parameters) ? operation.parameters : []),
	];
	const resolvedParameters = rawParameters.map((parameter) =>
		resolveRef(document, parameter),
	);

	for (const paramName of ["owner", "repository"]) {
		const param = resolvedParameters.find(
			(candidate) => candidate.name === paramName && candidate.in === "path",
		);
		expect(param).toBeDefined();
		expect(param?.required).toBe(true);
		const paramSchema = resolveRef(document, param?.schema);
		expect(paramSchema.type).toBe("string");
	}
}

function expectSuccessResponseSchema(
	document: JsonObject,
	operation: JsonObject,
	expectedProperties: readonly string[],
): void {
	const successSchema = getJsonResponseSchema(document, operation, "200");
	expect(successSchema.type).toBe("object");

	const properties = expectJsonObject(
		successSchema.properties,
		"200 response schema properties",
	);
	expect(Object.keys(properties)).toEqual(
		expect.arrayContaining([...expectedProperties]),
	);
	expect(successSchema.required).toEqual(
		expect.arrayContaining([...expectedProperties]),
	);
}

function expectErrorResponseSchemas(
	document: JsonObject,
	operation: JsonObject,
): void {
	for (const statusCode of ERROR_STATUS_CODES) {
		const errorSchema = getJsonResponseSchema(document, operation, statusCode);
		expect(errorSchema.type).toBe("object");

		const properties = expectJsonObject(
			errorSchema.properties,
			`${statusCode} error schema properties`,
		);
		const errorFieldSchema = resolveRef(document, properties.error);
		expect(errorFieldSchema.type).toBe("string");
	}
}

async function generateAndReadOpenApiDocument(): Promise<JsonObject> {
	await execFileAsync("npm", ["run", "generate:openapi"], {
		cwd: SERVER_DIR,
	});

	const rawDocument = await readFile(OPENAPI_OUTPUT_PATH, "utf8");
	const parsed: unknown = JSON.parse(rawDocument);

	return expectJsonObject(parsed, "openapi.json document");
}

describe("OpenAPI specification generation", () => {
	beforeEach(async () => {
		await rm(OPENAPI_OUTPUT_PATH, { force: true });
	});

	afterEach(async () => {
		await rm(OPENAPI_OUTPUT_PATH, { force: true });
	});

	it("writes a valid OpenAPI 3.x document to openapi.json at the project root when npm run generate:openapi is executed in server", async () => {
		const document = await generateAndReadOpenApiDocument();

		expect(document.openapi).toMatch(OPENAPI_VERSION_PATTERN);
		expect(document.info).toEqual(
			expect.objectContaining({
				title: expect.stringMatching(/\S/),
				version: expect.stringMatching(/\S/),
			}),
		);
		expect(isJsonObject(document.paths)).toBe(true);
	});

	it("documents all repository endpoints with path parameters, Zod response schemas, and error responses", async () => {
		const document = await generateAndReadOpenApiDocument();
		const paths = expectJsonObject(document.paths, "document.paths");

		for (const { path, expectedProperties } of REPOSITORY_ENDPOINTS) {
			const pathItem = expectJsonObject(paths[path], `path item for ${path}`);
			const operation = expectJsonObject(
				pathItem.get,
				`GET operation for ${path}`,
			);

			expectRepositoryPathParameters(document, pathItem, operation);
			expectSuccessResponseSchema(document, operation, expectedProperties);
			expectErrorResponseSchemas(document, operation);
		}
	});
});
