import httpx2
from fastapi import HTTPException, status

from .models import RepositoryResponse

GITHUB_API_BASE_URL = "https://api.github.com"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch repository from GitHub"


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


async def fetch_repository(owner: str, repository: str) -> RepositoryResponse:
    repository_url = f"{GITHUB_API_BASE_URL}/repos/{owner}/{repository}"
    try:
        async with httpx2.AsyncClient() as http_client:
            response = await http_client.get(repository_url)
    except httpx2.HTTPError as error:
        raise HTTPException(
            status.HTTP_502_BAD_GATEWAY, "Failed to reach GitHub API"
        ) from error

    if response.status_code != status.HTTP_200_OK:
        raise HTTPException(response.status_code, _extract_error_detail(response))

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
