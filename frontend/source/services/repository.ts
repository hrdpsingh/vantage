import type { ErrorResponse } from "../../../shared/types/error";
import type { RepositoryDashboard } from "../../../shared/types/repository";
import { formatRepositoryPath } from "../utilities/repository-path";

export async function getRepositoryDashboard(
  owner: string,
  repository: string,
): Promise<RepositoryDashboard> {
  const response = await fetch(
    `/api${formatRepositoryPath(owner, repository)}`,
  );

  if (!response.ok) {
    const { message } = (await response.json()) as ErrorResponse;
    throw new Error(message);
  }

  return (await response.json()) as RepositoryDashboard;
}
