export function applyCors(request: Request, response: Response): Response {
  const origin = request.headers.get("Origin");

  response.headers.append("Vary", "Origin");

  if (origin && origin === process.env.CORS_ORIGIN) {
    response.headers.set("Access-Control-Allow-Origin", origin);
  }

  return response;
}
