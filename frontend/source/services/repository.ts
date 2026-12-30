import type { ErrorResponse } from "../../../shared/types/error";
import type { RepositoryOverview } from "../../../shared/types/repository";

export async function getRepositoryOverview(
  owner: string,
  repository: string,
): Promise<RepositoryOverview> {
  const response = await fetch(
    `${process.env.API_URL}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
  );

  if (!response.ok) {
    const { message } = (await response.json()) as ErrorResponse;
    throw new Error(message);
  }

  return (await response.json()) as RepositoryOverview;
}
