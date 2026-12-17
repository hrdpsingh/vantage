// @vitest-environment node

import { mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { build, createServer } from "vite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const clientRoot = path.resolve(import.meta.dirname, "../..");
const viteConfigPath = path.resolve(clientRoot, "vite.config.ts");
const MISSING_API_URL_ERROR =
  /VITE_API_URL.*(not configured|not set|unset|missing|required|must be)|(not configured|not set|unset|missing|required|must be).*VITE_API_URL/i;

async function runDev(envDir: string): Promise<void> {
  const server = await createServer({
    configFile: viteConfigPath,
    root: clientRoot,
    envDir,
    mode: "development",
    logLevel: "silent",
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
    configFile: viteConfigPath,
    root: clientRoot,
    envDir,
    mode: "production",
    logLevel: "silent",
    build: {
      write: false,
    },
  });
}

describe("VITE_API_URL configuration", () => {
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

  it("fails dev startup and states the reason when .env is missing", async () => {
    await expect(runDev(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
  });

  it("fails dev startup and states the reason when VITE_API_URL is blank in .env", async () => {
    await writeFile(path.join(tempEnvDir, ".env"), "VITE_API_URL=   \n");

    await expect(runDev(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
  });

  it("allows dev startup when VITE_API_URL is configured in .env", async () => {
    await writeFile(path.join(tempEnvDir, ".env"), "VITE_API_URL=http://localhost:3000\n");

    await expect(runDev(tempEnvDir)).resolves.toBeUndefined();
  });

  it("fails build and states the reason when .env is missing", async () => {
    await expect(runBuild(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
  });

  it("fails build and states the reason when VITE_API_URL is blank in .env", async () => {
    await writeFile(path.join(tempEnvDir, ".env"), "VITE_API_URL=   \n");

    await expect(runBuild(tempEnvDir)).rejects.toThrow(MISSING_API_URL_ERROR);
  });

  it("allows build when VITE_API_URL is configured in .env", async () => {
    await writeFile(path.join(tempEnvDir, ".env"), "VITE_API_URL=http://localhost:3000\n");

    await expect(runBuild(tempEnvDir)).resolves.toBeUndefined();
  });
});
