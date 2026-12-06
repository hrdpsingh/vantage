import httpx2
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/repos", tags=["repos"])

GITHUB_API_BASE_URL = "https://api.github.com"


class RepoResponse(BaseModel):
    logo: str
    name: str


@router.get("/{owner}/{repo}", response_model=RepoResponse)
async def get_repo(owner: str, repo: str) -> RepoResponse:
    url = f"{GITHUB_API_BASE_URL}/repos/{owner}/{repo}"
    try:
        async with httpx2.AsyncClient() as client:
            response = await client.get(url)
    except httpx2.HTTPError as exc:
        raise HTTPException(
            status_code=502, detail="Failed to reach GitHub API"
        ) from exc

    if response.status_code != 200:
        raise HTTPException(
            status_code=response.status_code,
            detail="Failed to fetch repository from GitHub",
        )

    data = response.json()
    return RepoResponse(
        logo=data["owner"]["avatar_url"],
        name=data["name"],
    )
