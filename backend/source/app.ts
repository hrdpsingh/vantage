import { notFound } from "./errors/responses";
import { handleRepositoryRequest } from "./modules/repository/routes";

export async function handleRequest(request: Request): Promise<Response> {
  return (await handleRepositoryRequest(request)) ?? notFound("Not found");
}
