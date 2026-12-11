from fastapi import APIRouter

from dependencies import RepositoryServiceDependency

from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
    RepositoryContributor,
    RepositoryResponse,
    WeeklyCommitFrequencyEntry,
)

repository_router = APIRouter(prefix="/repos/{owner}/{repository}", tags=["repos"])


@repository_router.get("")
async def get_repository(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> RepositoryResponse:
    return await repository_service.fetch_repository(owner, repository)


@repository_router.get("/commits/hourly")
async def get_hourly_commit_frequency(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> HourlyCommitFrequencyResponse:
    return await repository_service.fetch_hourly_commit_frequency(owner, repository)


@repository_router.get("/languages")
async def get_repository_languages(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> dict[str, float]:
    return await repository_service.fetch_repository_languages(owner, repository)


@repository_router.get("/community/files")
async def get_community_files(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> CommunityFilesResponse:
    return await repository_service.fetch_community_files(owner, repository)


@repository_router.get("/commits/weekly")
async def get_weekly_commit_frequency(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> list[WeeklyCommitFrequencyEntry]:
    return await repository_service.fetch_weekly_commit_frequency(owner, repository)


@repository_router.get("/contributors")
async def get_repository_contributors(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> list[RepositoryContributor]:
    return await repository_service.fetch_repository_contributors(owner, repository)
