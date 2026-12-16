import { writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  type ResponseConfig,
} from "@asteasolutions/zod-to-openapi";
import type { z } from "zod";
import { TOO_MANY_REQUESTS_MESSAGE } from "../src/middleware/rate-limiter.ts";
import { INVALID_REPOSITORY_PARAMS_MESSAGE } from "../src/middleware/validate-repository-params.ts";
import {
  errorResponseSchema,
  REPOSITORY_NOT_FOUND_MESSAGE,
  repositoryParamsSchema,
} from "../src/models/repository.ts";
import { REPOSITORY_ROUTES } from "../src/routes/repository.ts";

const DEFAULT_OUTPUT_DIR = resolve(import.meta.dirname, "../..");
const OPENAPI_FILENAME = "openapi.json";
const OPENAPI_REPOSITORY_BASE_PATH = "/{owner}/{repository}";
const OPENAPI_DOCUMENT_CONFIG = {
  openapi: "3.1.0",
  info: {
    title: "Vantage API",
    version: "1.0.0",
  },
} as const;

const openApiErrorResponseSchema = errorResponseSchema.meta({
  id: "ErrorResponse",
});

function createJsonResponse(description: string, schema: z.ZodType): ResponseConfig {
  return {
    description,
    content: {
      "application/json": {
        schema,
      },
    },
  };
}

const ERROR_RESPONSES: Record<number, ResponseConfig> = {
  400: createJsonResponse(INVALID_REPOSITORY_PARAMS_MESSAGE, openApiErrorResponseSchema),
  404: createJsonResponse(REPOSITORY_NOT_FOUND_MESSAGE, openApiErrorResponseSchema),
  429: createJsonResponse(TOO_MANY_REQUESTS_MESSAGE, openApiErrorResponseSchema),
};

function createOpenApiDocument() {
  const registry = new OpenAPIRegistry();

  for (const route of REPOSITORY_ROUTES) {
    registry.registerPath({
      method: "get",
      path: `${OPENAPI_REPOSITORY_BASE_PATH}${route.path}`,
      summary: route.summary,
      request: {
        params: repositoryParamsSchema,
      },
      responses: {
        200: createJsonResponse(
          route.summary,
          route.responseSchema.meta({ id: route.responseSchemaName }),
        ),
        ...ERROR_RESPONSES,
      },
    });
  }

  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument(OPENAPI_DOCUMENT_CONFIG);
}

function resolveOutputPath(args: string[]): string {
  const { values } = parseArgs({
    args,
    options: {
      "output-dir": {
        type: "string",
      },
    },
  });

  const outputDir = values["output-dir"] ? resolve(values["output-dir"]) : DEFAULT_OUTPUT_DIR;

  return resolve(outputDir, OPENAPI_FILENAME);
}

const outputPath = resolveOutputPath(process.argv.slice(2));
const document = createOpenApiDocument();

await writeFile(outputPath, `${JSON.stringify(document, null, "\t")}\n`, "utf8");
