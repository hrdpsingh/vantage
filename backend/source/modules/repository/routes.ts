import { RequestError } from "octokit";
import { REPOSITORY_ROUTE } from "../../../../shared/routes/repository";
import { notFound } from "../../errors/responses";
import { getRepositoryDashboard } from "./service";

const repositoryPattern = new URLPattern({ pathname: REPOSITORY_ROUTE });

// Returns nothing if the request is not for a repository.
export async function handleRepositoryRequest(
  request: Request,
): Promise<Response | undefined> {
  const { owner, repository } =
    repositoryPattern.exec(request.url)?.pathname.groups ?? {};

  if (!owner || !repository) {
    return undefined;
  }

  try {
    return Response.json(await getRepositoryDashboard(owner, repository));
  } catch (error) {
    if (error instanceof RequestError && error.status === 404) {
      return notFound("Repository not found");
    }

    throw error;
  }
}
