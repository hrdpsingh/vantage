from fastapi import APIRouter

from .models import HourlyCommitFrequencyResponse, RepositoryResponse
from .services import (
    fetch_hourly_commit_frequency,
    fetch_repository,
    fetch_repository_languages,
)

repository_router = APIRouter(prefix="/repos", tags=["repos"])


@repository_router.get("/{owner}/{repository}")
async def get_repository(owner: str, repository: str) -> RepositoryResponse:
    return await fetch_repository(owner, repository)


@repository_router.get("/{owner}/{repository}/commits/hourly")
async def get_hourly_commit_frequency(
    owner: str, repository: str
) -> HourlyCommitFrequencyResponse:
    return await fetch_hourly_commit_frequency(owner, repository)


@repository_router.get("/{owner}/{repository}/languages")
async def get_repository_languages(owner: str, repository: str) -> dict[str, float]:
    return await fetch_repository_languages(owner, repository)
