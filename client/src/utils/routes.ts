/** Route path for the repository search landing page. */
export const HOME_ROUTE = "/";

/** Route prefix for repository dashboard pages. */
export const DASHBOARD_ROUTE_PREFIX = "/dashboard";

/** Route pattern for matching a repository dashboard page. */
export const DASHBOARD_ROUTE_PATTERN = `${DASHBOARD_ROUTE_PREFIX}/:owner/:repository`;

/**
 * Builds a URL-encoded dashboard route path for a GitHub repository.
 *
 * @param owner - GitHub username or organization name.
 * @param repository - GitHub repository name.
 * @returns Encoded client-side route path for the repository dashboard.
 */
export function buildDashboardPath(owner: string, repository: string): string {
  return `${DASHBOARD_ROUTE_PREFIX}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}
