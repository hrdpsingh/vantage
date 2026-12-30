import "./configuration/environment";
import index from "./index.html";
import { forwardToApi } from "./routes/api";

Bun.serve({
  port: process.env.PORT,
  routes: {
    "/api/*": forwardToApi,
    "/*": index,
  },
});
