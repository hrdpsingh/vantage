// @vitest-environment node

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { build, createServer, type InlineConfig } from "vite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import scenarios from "../scenarios.json" with { type: "json" };

const clientRoot = path.resolve(import.meta.dirname, "../..");
const viteConfigPath = path.resolve(clientRoot, "vite.config.ts");
const MISSING_API_URL_ERROR =
  /VITE_API_URL.*(not configured|not set|unset|missing|required|must be)|(not configured|not set|unset|missing|required|must be).*VITE_API_URL/i;

function createBaseViteConfig(envDir: string): InlineConfig {
  return {
    configFile: viteConfigPath,
    root: clientRoot,
    envDir,
    logLevel: "silent",
  };
}

async function runDev(envDir: string): Promise<void> {
  const server = await createServer({
    ...createBaseViteConfig(envDir),
    mode: "development",
    server: {
      port: 0,
    },
  });

  try {
    await server.listen();
  } finally {
    await server.close();
  }
}

async function runBuild(envDir: string): Promise<void> {
  await build({
    ...createBaseViteConfig(envDir),
    mode: "production",
    build: {
      write: false,
    },
  });
}

async function writeEnvFile(envDir: string, content: string): Promise<void> {
  await writeFile(path.join(envDir, ".env"), content);
}

describe(scenarios["10"], () => {
  let tempEnvDir: string;
  let originalViteApiUrl: string | undefined;

  beforeEach(async () => {
    originalViteApiUrl = process.env.VITE_API_URL;
    delete process.env.VITE_API_URL;
    tempEnvDir = await mkdtemp(path.join(os.tmpdir(), "vantage-client-env-"));
  });

  afterEach(async () => {
    if (originalViteApiUrl === undefined) {
      delete process.env.VITE_API_URL;
    } else {
      process.env.VITE_API_URL = originalViteApiUrl;
    }

    await rm(tempEnvDir, { recursive: true, force: true });
  });

  describe.each([
    { label: "dev startup", run: runDev },
    { label: "build", run: runBuild },
  ])("$label", ({ label, run }) => {
    it(`fails ${label} and states the reason when .env is missing`, async () => {
      await expect(run(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
    });

    it(`fails ${label} and states the reason when VITE_API_URL is blank in .env`, async () => {
      await writeEnvFile(tempEnvDir, "VITE_API_URL=   \n");

      await expect(run(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
    });

    it(`allows ${label} when VITE_API_URL is configured in .env`, async () => {
      await writeEnvFile(tempEnvDir, "VITE_API_URL=http://localhost:3000\n");

      await expect(run(tempEnvDir)).resolves.toBeUndefined();
    });
  });
});
