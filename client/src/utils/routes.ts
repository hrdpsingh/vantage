export const HOME_ROUTE = "/";
export const DASHBOARD_ROUTE_PREFIX = "/dashboard";
export const DASHBOARD_ROUTE_PATTERN = `${DASHBOARD_ROUTE_PREFIX}/:owner/:repository`;

export function buildDashboardPath(owner: string, repository: string): string {
  return `${DASHBOARD_ROUTE_PREFIX}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}
