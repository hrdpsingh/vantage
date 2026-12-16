export async function validateRepository(owner: string, repository: string): Promise<boolean> {
  const response = await fetch(
    `/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/overview`,
  );

  return response.ok;
}
