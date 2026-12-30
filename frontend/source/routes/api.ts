const API_PREFIX = "/api";

export function forwardToApi(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url);
  const headers = new Headers(request.headers);
  // The API has its own host, which fetch derives from the URL.
  headers.delete("Host");

  return fetch(
    `${process.env.API_URL}${pathname.slice(API_PREFIX.length)}${search}`,
    {
      method: request.method,
      headers,
      body: request.body,
      // Keeps the body consistent with the forwarded Content-Encoding header.
      decompress: false,
    },
  );
}
