from fastapi import APIRouter

from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
    RepositoryContributor,
    RepositoryResponse,
    WeeklyCommitFrequencyEntry,
)
from .services import (
    fetch_community_files,
    fetch_hourly_commit_frequency,
    fetch_repository,
    fetch_repository_contributors,
    fetch_repository_languages,
    fetch_weekly_commit_frequency,
)

repository_router = APIRouter(prefix="/repos/{owner}/{repository}", tags=["repos"])


@repository_router.get("")
async def get_repository(owner: str, repository: str) -> RepositoryResponse:
    return await fetch_repository(owner, repository)


@repository_router.get("/commits/hourly")
async def get_hourly_commit_frequency(
    owner: str, repository: str
) -> HourlyCommitFrequencyResponse:
    return await fetch_hourly_commit_frequency(owner, repository)


@repository_router.get("/languages")
async def get_repository_languages(owner: str, repository: str) -> dict[str, float]:
    return await fetch_repository_languages(owner, repository)


@repository_router.get("/community/files")
async def get_community_files(owner: str, repository: str) -> CommunityFilesResponse:
    return await fetch_community_files(owner, repository)


@repository_router.get("/commits/weekly")
async def get_weekly_commit_frequency(
    owner: str, repository: str
) -> list[WeeklyCommitFrequencyEntry]:
    return await fetch_weekly_commit_frequency(owner, repository)


@repository_router.get("/contributors")
async def get_repository_contributors(
    owner: str, repository: str
) -> list[RepositoryContributor]:
    return await fetch_repository_contributors(owner, repository)
