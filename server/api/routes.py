from collections.abc import AsyncIterator
from typing import Annotated

import httpx2
from fastapi import APIRouter, Depends, Request

from .client import GitHubClient
from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
    RepositoryContributor,
    RepositoryResponse,
    WeeklyCommitFrequencyEntry,
)
from .services import RepositoryService

repository_router = APIRouter(prefix="/repos/{owner}/{repository}", tags=["repos"])


async def get_repository_service(
    request: Request,
) -> AsyncIterator[RepositoryService]:
    http_client: httpx2.AsyncClient | None = getattr(
        request.app.state, "http_client", None
    )
    if http_client is not None:
        yield RepositoryService(GitHubClient(http_client))
        return

    async with httpx2.AsyncClient() as fallback_http_client:
        yield RepositoryService(GitHubClient(fallback_http_client))


RepositoryServiceDependency = Annotated[
    RepositoryService, Depends(get_repository_service)
]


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
