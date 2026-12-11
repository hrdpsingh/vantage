export const HOME_ROUTE = "/";
const DASHBOARD_ROUTE_PREFIX = "/dashboard";
export const DASHBOARD_ROUTE_PATTERN = `${DASHBOARD_ROUTE_PREFIX}/:owner/:repository`;

export type DashboardRouteParams = {
  owner: string;
  repository: string;
};

export function buildDashboardPath(owner: string, repository: string): string {
  return `${DASHBOARD_ROUTE_PREFIX}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}
