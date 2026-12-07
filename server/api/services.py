import httpx2
from fastapi import HTTPException

from .models import RepoResponse

GITHUB_API_BASE_URL = "https://api.github.com"


async def fetch_repo(owner: str, repo: str) -> RepoResponse:
    try:
        async with httpx2.AsyncClient() as client:
            response = await client.get(f"{GITHUB_API_BASE_URL}/repos/{owner}/{repo}")
    except httpx2.HTTPError as exc:
        raise HTTPException(502, "Failed to reach GitHub API") from exc

    if response.status_code != 200:
        raise HTTPException(
            response.status_code, "Failed to fetch repository from GitHub"
        )

    data = response.json()
    return RepoResponse(logo=data["owner"]["avatar_url"], name=data["name"])
