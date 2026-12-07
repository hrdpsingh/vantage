from fastapi import APIRouter

from .models import RepositoryResponse
from .services import fetch_repository

repository_router = APIRouter(prefix="/repos", tags=["repos"])


@repository_router.get("/{owner}/{repository}")
async def get_repository(owner: str, repository: str) -> RepositoryResponse:
    return await fetch_repository(owner, repository)
