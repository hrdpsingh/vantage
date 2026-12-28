import { handleRequest } from "./app";
import { requireEnvironmentVariable } from "./configuration/environment";

const port = requireEnvironmentVariable("PORT");
requireEnvironmentVariable("CORS_ORIGIN");

Bun.serve({ port, fetch: handleRequest });
