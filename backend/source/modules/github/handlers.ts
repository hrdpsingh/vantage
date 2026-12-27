import type { ROUTES } from "../../../../shared/routes/github";
import { handleError } from "../../errors/responses";
import { getRepositoryHealth, getRepositoryOverview } from "./service";

export async function handleOverview(
  request: Bun.BunRequest<typeof ROUTES.overview>,
): Promise<Response> {
  const { owner, repository } = request.params;

  try {
    return Response.json(await getRepositoryOverview(owner, repository));
  } catch (error) {
    return handleError(error);
  }
}

export async function handleHealth(
  request: Bun.BunRequest<typeof ROUTES.health>,
): Promise<Response> {
  const { owner, repository } = request.params;

  try {
    return Response.json(await getRepositoryHealth(owner, repository));
  } catch (error) {
    return handleError(error);
  }
}
