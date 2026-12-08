from datetime import UTC, datetime
from typing import Any

from .client import fetch_repository_response
from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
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


async def fetch_repository(owner: str, repository: str) -> RepositoryResponse:
    response = await fetch_repository_response(owner, repository)
    repository_data = response.json()
    return RepositoryResponse(
        logo=repository_data["owner"]["avatar_url"],
        name=repository_data["name"],
        stars=repository_data["stargazers_count"],
        issue_count=repository_data["open_issues_count"],
        fork_count=repository_data["forks_count"],
        repository_link=repository_data["html_url"],
        repository_size=repository_data["size"],
    )


async def fetch_hourly_commit_frequency(
    owner: str, repository: str
) -> HourlyCommitFrequencyResponse:
    response = await fetch_repository_response(owner, repository, "/stats/punch_card")
    punch_card_entries: list[list[int]] = response.json()
    return _build_hourly_commit_frequency(punch_card_entries)


async def fetch_repository_languages(owner: str, repository: str) -> dict[str, float]:
    response = await fetch_repository_response(owner, repository, "/languages")
    languages_bytes: dict[str, int] = response.json()
    return _calculate_language_percentages(languages_bytes)


async def fetch_community_files(owner: str, repository: str) -> CommunityFilesResponse:
    response = await fetch_repository_response(owner, repository, "/community/profile")
    community_profile = response.json()
    community_files = community_profile.get("files", {})
    community_file_statuses = {
        field_name: community_files.get(field_name) is not None
        for field_name in CommunityFilesResponse.model_fields
    }
    return CommunityFilesResponse.model_validate(community_file_statuses)


async def fetch_weekly_commit_frequency(
    owner: str, repository: str
) -> list[WeeklyCommitFrequencyEntry]:
    response = await fetch_repository_response(
        owner, repository, "/stats/commit_activity"
    )
    commit_activity_entries: list[dict[str, Any]] = response.json()
    return _build_weekly_commit_frequency(commit_activity_entries)
