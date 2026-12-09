"""Business logic for transforming GitHub API data into response models."""

from datetime import UTC, datetime
from typing import Any

from .client import GitHubClient, GitHubEndpoint
from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
    RepositoryContributor,
    RepositoryResponse,
    WeeklyCommitFrequencyEntry,
)

DAYS_OF_WEEK = (
    "sunday",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
)
HOURS_PER_DAY = 24
PERCENTAGE_SCALE = 100
PERCENTAGE_DECIMAL_PLACES = 2


def _build_repository(repository_data: dict[str, Any]) -> RepositoryResponse:
    """Map raw GitHub repository metadata to a ``RepositoryResponse``.

    Args:
        repository_data: Raw repository object returned by the GitHub API.

    Returns:
        Normalized ``RepositoryResponse`` model.
    """
    return RepositoryResponse(
        logo=repository_data["owner"]["avatar_url"],
        name=repository_data["name"],
        stars=repository_data["stargazers_count"],
        issue_count=repository_data["open_issues_count"],
        fork_count=repository_data["forks_count"],
        repository_link=repository_data["html_url"],
        repository_size=repository_data["size"],
    )


def _build_hourly_commit_frequency(
    punch_card_entries: list[list[int]],
) -> HourlyCommitFrequencyResponse:
    """Group GitHub punch card triplets into 24-hour lists per weekday.

    Args:
        punch_card_entries: List of ``[day_index, hour, commit_count]`` entries.

    Returns:
        ``HourlyCommitFrequencyResponse`` populated with commit counts.
    """
    hourly_commits: dict[str, list[int]] = {
        day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK
    }
    for day_index, hour, commit_count in punch_card_entries:
        hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    return HourlyCommitFrequencyResponse.model_validate(hourly_commits)


def _calculate_language_percentages(
    languages_bytes: dict[str, int],
) -> dict[str, float]:
    """Convert per-language byte counts into rounded percentage shares.

    Args:
        languages_bytes: Mapping of language names to byte counts.

    Returns:
        Mapping of language names to percentages rounded to two decimal places,
        or an empty dictionary when the total byte count is zero.
    """
    total_bytes = sum(languages_bytes.values())
    if total_bytes == 0:
        return {}

    return {
        language: round(
            (byte_count / total_bytes) * PERCENTAGE_SCALE,
            PERCENTAGE_DECIMAL_PLACES,
        )
        for language, byte_count in languages_bytes.items()
    }


def _build_community_files(
    community_profile: dict[str, Any],
) -> CommunityFilesResponse:
    """Extract community health file presence flags from a community profile.

    Args:
        community_profile: Raw community profile object from the GitHub API.

    Returns:
        ``CommunityFilesResponse`` with boolean flags for each tracked file.
    """
    community_files = community_profile.get("files") or {}
    community_file_statuses = {
        field_name: community_files.get(field_name) is not None
        for field_name in CommunityFilesResponse.model_fields
    }
    return CommunityFilesResponse.model_validate(community_file_statuses)


def _build_weekly_commit_frequency(
    commit_activity_entries: list[dict[str, Any]],
) -> list[WeeklyCommitFrequencyEntry]:
    """Transform GitHub weekly commit activity entries into response models.

    Args:
        commit_activity_entries: Weekly activity records containing Unix
            timestamps and total commit counts.

    Returns:
        List of ``WeeklyCommitFrequencyEntry`` models with UTC ISO dates.
    """
    return [
        WeeklyCommitFrequencyEntry(
            week=datetime.fromtimestamp(entry["week"], tz=UTC).date().isoformat(),
            commits=entry["total"],
        )
        for entry in commit_activity_entries
    ]


def _build_repository_contributors(
    contributor_entries: list[dict[str, Any]],
) -> list[RepositoryContributor]:
    """Map raw GitHub contributor records to ``RepositoryContributor`` models.

    Args:
        contributor_entries: List of contributor objects from the GitHub API.

    Returns:
        List of normalized ``RepositoryContributor`` models.
    """
    return [
        RepositoryContributor(
            username=contributor["login"],
            avatar_url=contributor["avatar_url"],
            profile_url=contributor["html_url"],
            commits=contributor["contributions"],
        )
        for contributor in contributor_entries
    ]


class RepositoryService:
    """Service layer for fetching and normalizing GitHub repository metrics."""

    def __init__(self, github_client: GitHubClient) -> None:
        """Initialize the service with a GitHub API client.

        Args:
            github_client: Client used to query GitHub repository endpoints.
        """
        self._github_client = github_client

    async def fetch_repository(self, owner: str, repository: str) -> RepositoryResponse:
        """Fetch summary metadata for a repository.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            Normalized ``RepositoryResponse`` model.
        """
        repository_data = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.REPOSITORY
        )
        return _build_repository(repository_data)

    async def fetch_hourly_commit_frequency(
        self, owner: str, repository: str
    ) -> HourlyCommitFrequencyResponse:
        """Fetch hourly commit counts grouped by day of the week.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            ``HourlyCommitFrequencyResponse`` for Sunday through Saturday.
        """
        punch_card_entries = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.PUNCH_CARD
        )
        return _build_hourly_commit_frequency(punch_card_entries)

    async def fetch_repository_languages(
        self, owner: str, repository: str
    ) -> dict[str, float]:
        """Fetch language usage percentages for a repository.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            Mapping of language names to rounded percentage shares.
        """
        languages_bytes = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.LANGUAGES
        )
        return _calculate_language_percentages(languages_bytes)

    async def fetch_community_files(
        self, owner: str, repository: str
    ) -> CommunityFilesResponse:
        """Fetch community health file presence statuses for a repository.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            ``CommunityFilesResponse`` indicating which files are present.
        """
        community_profile = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.COMMUNITY_PROFILE
        )
        return _build_community_files(community_profile)

    async def fetch_weekly_commit_frequency(
        self, owner: str, repository: str
    ) -> list[WeeklyCommitFrequencyEntry]:
        """Fetch weekly commit totals over the past year for a repository.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            List of ``WeeklyCommitFrequencyEntry`` models.
        """
        commit_activity_entries = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.COMMIT_ACTIVITY
        )
        return _build_weekly_commit_frequency(commit_activity_entries)

    async def fetch_repository_contributors(
        self, owner: str, repository: str
    ) -> list[RepositoryContributor]:
        """Fetch contributors and their commit counts for a repository.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.

        Returns:
            List of ``RepositoryContributor`` models.
        """
        contributor_entries = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.CONTRIBUTORS
        )
        return _build_repository_contributors(contributor_entries)
