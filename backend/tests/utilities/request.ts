import { REPOSITORY_ROUTE } from "../../../shared/routes/repository";
import { handleRequest } from "../../source/app";

export function requestRepository(
  owner: string,
  repository: string,
): Promise<Response> {
  const path = REPOSITORY_ROUTE.replace(":owner", owner).replace(
    ":repository",
    repository,
  );

  return handleRequest(new Request(`http://localhost${path}`));
}
