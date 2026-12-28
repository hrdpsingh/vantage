import { RequestError } from "octokit";
import { notFound } from "./errors/responses";
import { applyCors } from "./middlewares/cors";
import { repositoryRoutes } from "./modules/repository/routes";

export async function handleRequest(request: Request): Promise<Response> {
  return applyCors(request, await routeRequest(request));
}

async function routeRequest(request: Request): Promise<Response> {
  for (const { pattern, handler } of repositoryRoutes) {
    const { owner, repository } =
      pattern.exec(request.url)?.pathname.groups ?? {};

    if (!owner || !repository) {
      continue;
    }

    try {
      return Response.json(await handler(owner, repository));
    } catch (error) {
      if (error instanceof RequestError && error.status === 404) {
        return notFound("Repository not found");
      }

      throw error;
    }
  }

  return notFound("Not found");
}
