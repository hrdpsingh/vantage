import httpx2
from fastapi import HTTPException

from .models import RepositoryResponse

GITHUB_API_BASE_URL = "https://api.github.com"


async def fetch_repository(owner: str, repository: str) -> RepositoryResponse:
    try:
        async with httpx2.AsyncClient() as http_client:
            response = await http_client.get(
                f"{GITHUB_API_BASE_URL}/repos/{owner}/{repository}"
            )
    except httpx2.HTTPError as error:
        raise HTTPException(502, "Failed to reach GitHub API") from error

    if response.status_code != 200:
        raise HTTPException(
            response.status_code, "Failed to fetch repository from GitHub"
        )

    repository_data = response.json()
    return RepositoryResponse(
        logo=repository_data["owner"]["avatar_url"],
        name=repository_data["name"],
    )
