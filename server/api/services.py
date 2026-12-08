from datetime import UTC, datetime
from enum import StrEnum
from typing import Any

from .client import GitHubClient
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


class GitHubEndpoint(StrEnum):
    REPOSITORY = ""
    PUNCH_CARD = "/stats/punch_card"
    LANGUAGES = "/languages"
    COMMUNITY_PROFILE = "/community/profile"
    COMMIT_ACTIVITY = "/stats/commit_activity"
    CONTRIBUTORS = "/contributors"


def _build_repository(repository_data: dict[str, Any]) -> RepositoryResponse:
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
    hourly_commits: dict[str, list[int]] = {
        day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK
    }
    for day_index, hour, commit_count in punch_card_entries:
        hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    return HourlyCommitFrequencyResponse.model_validate(hourly_commits)


def _calculate_language_percentages(
    languages_bytes: dict[str, int],
) -> dict[str, float]:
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
    community_files = community_profile.get("files") or {}
    community_file_statuses = {
        field_name: community_files.get(field_name) is not None
        for field_name in CommunityFilesResponse.model_fields
    }
    return CommunityFilesResponse.model_validate(community_file_statuses)


def _build_weekly_commit_frequency(
    commit_activity_entries: list[dict[str, Any]],
) -> list[WeeklyCommitFrequencyEntry]:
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
    def __init__(self, github_client: GitHubClient) -> None:
        self._github_client = github_client

    async def fetch_repository(self, owner: str, repository: str) -> RepositoryResponse:
        repository_data = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.REPOSITORY
        )
        return _build_repository(repository_data)

    async def fetch_hourly_commit_frequency(
        self, owner: str, repository: str
    ) -> HourlyCommitFrequencyResponse:
        punch_card_entries: list[
            list[int]
        ] = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.PUNCH_CARD
        )
        return _build_hourly_commit_frequency(punch_card_entries)

    async def fetch_repository_languages(
        self, owner: str, repository: str
    ) -> dict[str, float]:
        languages_bytes: dict[
            str, int
        ] = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.LANGUAGES
        )
        return _calculate_language_percentages(languages_bytes)

    async def fetch_community_files(
        self, owner: str, repository: str
    ) -> CommunityFilesResponse:
        community_profile = await self._github_client.fetch_repository_object(
            owner, repository, GitHubEndpoint.COMMUNITY_PROFILE
        )
        return _build_community_files(community_profile)

    async def fetch_weekly_commit_frequency(
        self, owner: str, repository: str
    ) -> list[WeeklyCommitFrequencyEntry]:
        commit_activity_entries: list[
            dict[str, Any]
        ] = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.COMMIT_ACTIVITY
        )
        return _build_weekly_commit_frequency(commit_activity_entries)

    async def fetch_repository_contributors(
        self, owner: str, repository: str
    ) -> list[RepositoryContributor]:
        contributor_entries: list[
            dict[str, Any]
        ] = await self._github_client.fetch_repository_list(
            owner, repository, GitHubEndpoint.CONTRIBUTORS
        )
        return _build_repository_contributors(contributor_entries)
