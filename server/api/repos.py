import httpx2
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/repos", tags=["repos"])
GITHUB_API_BASE_URL = "https://api.github.com"


class RepoResponse(BaseModel):
    logo: str
    name: str


@router.get("/{owner}/{repo}")
async def get_repo(owner: str, repo: str) -> RepoResponse:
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
