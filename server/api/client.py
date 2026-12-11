from enum import StrEnum
from http import HTTPStatus
from typing import Any

import httpx2

GITHUB_REPOSITORIES_URL = "https://api.github.com/repos"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch data from GitHub"
GITHUB_UNREACHABLE_ERROR_DETAIL = "Failed to reach GitHub API"
GITHUB_ERROR_MESSAGE_KEY = "message"


class GitHubEndpoint(StrEnum):
    REPOSITORY = ""
    PUNCH_CARD = "/stats/punch_card"
    LANGUAGES = "/languages"
    COMMUNITY_PROFILE = "/community/profile"
    COMMIT_ACTIVITY = "/stats/commit_activity"
    CONTRIBUTORS = "/contributors"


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
        message = error_payload.get(GITHUB_ERROR_MESSAGE_KEY)
        if isinstance(message, str) and message:
            return message

    return DEFAULT_GITHUB_ERROR_DETAIL


class GitHubClient:
    def __init__(self, http_client: httpx2.AsyncClient) -> None:
        self._http_client = http_client

    async def _fetch_repository_json(
        self,
        owner: str,
        repository: str,
        endpoint: GitHubEndpoint = GitHubEndpoint.REPOSITORY,
    ) -> object:
        url = f"{GITHUB_REPOSITORIES_URL}/{owner}/{repository}{endpoint}"
        try:
            response = await self._http_client.get(url)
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
        self,
        owner: str,
        repository: str,
        endpoint: GitHubEndpoint = GitHubEndpoint.REPOSITORY,
    ) -> dict[str, Any]:
        payload = await self._fetch_repository_json(owner, repository, endpoint)
        if not isinstance(payload, dict):
            raise GitHubAPIError(HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL)
        return payload

    async def fetch_repository_list(
        self,
        owner: str,
        repository: str,
        endpoint: GitHubEndpoint = GitHubEndpoint.REPOSITORY,
    ) -> list[Any]:
        payload = await self._fetch_repository_json(owner, repository, endpoint)
        if not isinstance(payload, list):
            raise GitHubAPIError(HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL)
        return payload
