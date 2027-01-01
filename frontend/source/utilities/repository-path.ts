interface RepositoryPath {
  owner: string;
  repository: string;
}

export function formatRepositoryPath(
  owner: string,
  repository: string,
): string {
  return `/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}

export function parseRepositoryPath(pathname: string): RepositoryPath | null {
  const [, owner, repository] = /^\/([^/]+)\/([^/]+)\/?$/.exec(pathname) ?? [];

  if (!owner || !repository) {
    return null;
  }

  try {
    return {
      owner: decodeURIComponent(owner),
      repository: decodeURIComponent(repository),
    };
  } catch {
    // The path contains malformed percent-encoding.
    return null;
  }
}
