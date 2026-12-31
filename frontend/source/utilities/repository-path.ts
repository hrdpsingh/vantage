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
  const match = /^\/([^/]+)\/([^/]+)\/?$/.exec(pathname);

  if (!match) {
    return null;
  }

  try {
    return {
      owner: decodeURIComponent(match[1]),
      repository: decodeURIComponent(match[2]),
    };
  } catch {
    // The path contains malformed percent-encoding.
    return null;
  }
}
