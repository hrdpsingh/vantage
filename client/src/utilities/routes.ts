export const ROUTES = {
  home: "/",
  dashboard: "/dashboard/:owner/:repository",
} as const;

export function buildDashboardPath(owner: string, repository: string): string {
  return `/dashboard/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}
