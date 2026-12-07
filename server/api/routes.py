from fastapi import APIRouter

from .models import RepoResponse
from .services import fetch_repo

router = APIRouter(prefix="/repos", tags=["repos"])


@router.get("/{owner}/{repo}")
async def get_repo(owner: str, repo: str) -> RepoResponse:
    return await fetch_repo(owner, repo)
