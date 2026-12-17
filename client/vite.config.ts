import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { defineConfig } from "vitest/config";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: "require-vite-api-url",
      configResolved(config) {
        if (config.mode === "test") {
          return;
        }

        const apiUrl: unknown = config.env.VITE_API_URL;
        if (typeof apiUrl !== "string" || apiUrl.trim() === "") {
          throw new Error("VITE_API_URL is not configured");
        }
      },
    },
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] }),
  ],
  test: {
    environment: "jsdom",
    setupFiles: "./tests/setup.ts",
  },
});
