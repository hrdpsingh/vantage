"""FastAPI routes for repository metrics and metadata."""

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
    """Return summary metadata for a GitHub repository.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        Normalized repository metadata.
    """
    return await repository_service.fetch_repository(owner, repository)


@repository_router.get("/commits/hourly")
async def get_hourly_commit_frequency(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> HourlyCommitFrequencyResponse:
    """Return hourly commit counts grouped by day of the week.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        Hourly commit counts for each day from Sunday through Saturday.
    """
    return await repository_service.fetch_hourly_commit_frequency(owner, repository)


@repository_router.get("/languages")
async def get_repository_languages(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> dict[str, float]:
    """Return programming language usage percentages for a repository.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        Mapping of language names to percentage shares rounded to two decimals.
    """
    return await repository_service.fetch_repository_languages(owner, repository)


@repository_router.get("/community/files")
async def get_community_files(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> CommunityFilesResponse:
    """Return presence flags for standard community health files.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        Boolean flags indicating which community files exist in the repository.
    """
    return await repository_service.fetch_community_files(owner, repository)


@repository_router.get("/commits/weekly")
async def get_weekly_commit_frequency(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> list[WeeklyCommitFrequencyEntry]:
    """Return weekly commit totals for the repository over the past year.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        List of weekly commit frequency entries keyed by ISO date.
    """
    return await repository_service.fetch_weekly_commit_frequency(owner, repository)


@repository_router.get("/contributors")
async def get_repository_contributors(
    owner: str,
    repository: str,
    repository_service: RepositoryServiceDependency,
) -> list[RepositoryContributor]:
    """Return contributors and their commit counts for a repository.

    Args:
        owner: GitHub username or organization name.
        repository: Repository name.
        repository_service: Service dependency for fetching repository data.

    Returns:
        List of contributor profiles with contribution counts.
    """
    return await repository_service.fetch_repository_contributors(owner, repository)
