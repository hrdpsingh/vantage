import { createApp } from "./app.ts";

const corsOrigin = process.env.CORS_ORIGIN?.trim();

if (!corsOrigin) {
  console.error("CORS_ORIGIN environment variable is required and must be non-empty.");
  process.exit(1);
}

const DEFAULT_PORT = 3000;
const port = Number(process.env.PORT) || DEFAULT_PORT;

const app = createApp({ corsOrigin, enableRequestLogging: true });

app.listen(port, () => {
  console.log(`Server listening on port ${port}`);
});
