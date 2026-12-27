import { handleRequest } from "../../source/app";

export function requestRoute(
  route: string,
  owner: string,
  repository: string,
): Promise<Response> {
  const path = route
    .replace(":owner", owner)
    .replace(":repository", repository);

  return handleRequest(new Request(`http://localhost${path}`));
}
