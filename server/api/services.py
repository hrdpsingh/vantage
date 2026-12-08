import httpx2
from fastapi import HTTPException, status

from .models import (
    CommunityFilesResponse,
    HourlyCommitFrequencyResponse,
    RepositoryResponse,
)

GITHUB_REPOSITORIES_URL = "https://api.github.com/repos"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch data from GitHub"
GITHUB_UNREACHABLE_ERROR_DETAIL = "Failed to reach GitHub API"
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


def _extract_error_detail(response: httpx2.Response) -> str:
    try:
        error_payload = response.json()
    except ValueError:
        return DEFAULT_GITHUB_ERROR_DETAIL

    if isinstance(error_payload, dict):
        message = error_payload.get("message")
        if isinstance(message, str):
            return message

    return DEFAULT_GITHUB_ERROR_DETAIL


async def _fetch_repository_response(
    owner: str, repository: str, path: str = ""
) -> httpx2.Response:
    url = f"{GITHUB_REPOSITORIES_URL}/{owner}/{repository}{path}"
    try:
        async with httpx2.AsyncClient() as http_client:
            response = await http_client.get(url)
    except httpx2.HTTPError as error:
        raise HTTPException(
            status.HTTP_502_BAD_GATEWAY, GITHUB_UNREACHABLE_ERROR_DETAIL
        ) from error

    if response.status_code != status.HTTP_200_OK:
        raise HTTPException(response.status_code, _extract_error_detail(response))

    return response


async def fetch_repository(owner: str, repository: str) -> RepositoryResponse:
    response = await _fetch_repository_response(owner, repository)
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
    response = await _fetch_repository_response(owner, repository, "/stats/punch_card")
    punch_card_entries: list[list[int]] = response.json()
    hourly_commits: dict[str, list[int]] = {
        day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK
    }
    for day_index, hour, commit_count in punch_card_entries:
        hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    return HourlyCommitFrequencyResponse.model_validate(hourly_commits)


async def fetch_repository_languages(owner: str, repository: str) -> dict[str, float]:
    response = await _fetch_repository_response(owner, repository, "/languages")
    languages_bytes: dict[str, int] = response.json()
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


async def fetch_community_files(owner: str, repository: str) -> CommunityFilesResponse:
    response = await _fetch_repository_response(owner, repository, "/community/profile")
    community_profile = response.json()
    community_files = community_profile.get("files", {})
    return CommunityFilesResponse(
        readme=community_files.get("readme") is not None,
        license=community_files.get("license") is not None,
        contributing=community_files.get("contributing") is not None,
        code_of_conduct=community_files.get("code_of_conduct") is not None,
        issue_template=community_files.get("issue_template") is not None,
        pull_request_template=community_files.get("pull_request_template") is not None,
    )
