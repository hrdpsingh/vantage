import { handleRequest } from "./app";
import { requireEnvironmentVariable } from "./configuration/environment";

const port = requireEnvironmentVariable("PORT");

Bun.serve({ port, fetch: handleRequest });
