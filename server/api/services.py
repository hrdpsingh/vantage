import httpx2
from fastapi import HTTPException, status

from .models import HourlyCommitFrequencyResponse, RepositoryResponse

GITHUB_API_BASE_URL = "https://api.github.com"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch repository from GitHub"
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


async def _request_github(url: str) -> httpx2.Response:
    try:
        async with httpx2.AsyncClient() as http_client:
            response = await http_client.get(url)
    except httpx2.HTTPError as error:
        raise HTTPException(
            status.HTTP_502_BAD_GATEWAY, "Failed to reach GitHub API"
        ) from error

    if response.status_code != status.HTTP_200_OK:
        raise HTTPException(response.status_code, _extract_error_detail(response))

    return response


async def fetch_repository(owner: str, repository: str) -> RepositoryResponse:
    repository_url = f"{GITHUB_API_BASE_URL}/repos/{owner}/{repository}"
    response = await _request_github(repository_url)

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
    punch_card_url = (
        f"{GITHUB_API_BASE_URL}/repos/{owner}/{repository}/stats/punch_card"
    )
    response = await _request_github(punch_card_url)
    punch_card_entries: list[list[int]] = response.json()

    hourly_commits: dict[str, list[int]] = {
        day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK
    }
    for day_index, hour, commit_count in punch_card_entries:
        hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    return HourlyCommitFrequencyResponse(
        sunday=hourly_commits["sunday"],
        monday=hourly_commits["monday"],
        tuesday=hourly_commits["tuesday"],
        wednesday=hourly_commits["wednesday"],
        thursday=hourly_commits["thursday"],
        friday=hourly_commits["friday"],
        saturday=hourly_commits["saturday"],
    )
