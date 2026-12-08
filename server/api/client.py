from http import HTTPStatus
from typing import Any

import httpx2

GITHUB_REPOSITORIES_URL = "https://api.github.com/repos"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch data from GitHub"
GITHUB_UNREACHABLE_ERROR_DETAIL = "Failed to reach GitHub API"


class GitHubAPIError(Exception):
    def __init__(self, status_code: int, detail: str) -> None:
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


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


async def _fetch_repository_json(
    owner: str, repository: str, endpoint: str = ""
) -> object:
    url = f"{GITHUB_REPOSITORIES_URL}/{owner}/{repository}{endpoint}"
    try:
        async with httpx2.AsyncClient() as http_client:
            response = await http_client.get(url)
    except httpx2.HTTPError as error:
        raise GitHubAPIError(
            HTTPStatus.BAD_GATEWAY, GITHUB_UNREACHABLE_ERROR_DETAIL
        ) from error

    if response.status_code != HTTPStatus.OK:
        raise GitHubAPIError(response.status_code, _extract_error_detail(response))

    try:
        return response.json()
    except ValueError as error:
        raise GitHubAPIError(
            HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL
        ) from error


async def fetch_repository_object(
    owner: str, repository: str, endpoint: str = ""
) -> dict[str, Any]:
    payload = await _fetch_repository_json(owner, repository, endpoint)
    if not isinstance(payload, dict):
        raise GitHubAPIError(HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL)
    return payload


async def fetch_repository_list(
    owner: str, repository: str, endpoint: str = ""
) -> list[Any]:
    payload = await _fetch_repository_json(owner, repository, endpoint)
    if not isinstance(payload, list):
        raise GitHubAPIError(HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL)
    return payload
