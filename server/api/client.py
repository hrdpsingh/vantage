"""GitHub REST API client and error types."""

from enum import StrEnum
from http import HTTPStatus
from typing import Any

import httpx2

GITHUB_REPOSITORIES_URL = "https://api.github.com/repos"
DEFAULT_GITHUB_ERROR_DETAIL = "Failed to fetch data from GitHub"
GITHUB_UNREACHABLE_ERROR_DETAIL = "Failed to reach GitHub API"
GITHUB_ERROR_MESSAGE_KEY = "message"


class GitHubEndpoint(StrEnum):
    """Relative GitHub REST API endpoint suffixes for repository resources."""

    REPOSITORY = ""
    PUNCH_CARD = "/stats/punch_card"
    LANGUAGES = "/languages"
    COMMUNITY_PROFILE = "/community/profile"
    COMMIT_ACTIVITY = "/stats/commit_activity"
    CONTRIBUTORS = "/contributors"


class GitHubAPIError(Exception):
    """Exception raised when a GitHub API request fails or returns invalid data.

    Attributes:
        status_code: HTTP status code associated with the failure.
        detail: Human-readable error description returned to callers.
    """

    def __init__(self, status_code: int, detail: str) -> None:
        """Initialize the error with an HTTP status code and detail message.

        Args:
            status_code: HTTP status code representing the failure.
            detail: Error message describing what went wrong.
        """
        super().__init__(detail)
        self.status_code = status_code
        self.detail = detail


def _extract_error_detail(response: httpx2.Response) -> str:
    """Extract an error message from a GitHub API error response.

    Args:
        response: Non-OK HTTP response returned by the GitHub API.

    Returns:
        The ``message`` field from the JSON payload if present, otherwise a
        default error message.
    """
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
    """Asynchronous client for fetching repository data from the GitHub API."""

    def __init__(self, http_client: httpx2.AsyncClient) -> None:
        """Initialize the GitHub client.

        Args:
            http_client: Asynchronous HTTP client used to perform requests.
        """
        self._http_client = http_client

    async def _fetch_repository_json(
        self,
        owner: str,
        repository: str,
        endpoint: GitHubEndpoint = GitHubEndpoint.REPOSITORY,
    ) -> object:
        """Fetch and decode JSON from a GitHub repository endpoint.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.
            endpoint: Repository sub-endpoint to request.

        Returns:
            Decoded JSON payload from the GitHub API.

        Raises:
            GitHubAPIError: If the network request fails, returns a non-200
                status code, or yields invalid JSON.
        """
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
        """Fetch a JSON object from a GitHub repository endpoint.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.
            endpoint: Repository sub-endpoint to request.

        Returns:
            JSON object decoded as a dictionary.

        Raises:
            GitHubAPIError: If the request fails or the payload is not a JSON object.
        """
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
        """Fetch a JSON array from a GitHub repository endpoint.

        Args:
            owner: GitHub username or organization name.
            repository: Repository name.
            endpoint: Repository sub-endpoint to request.

        Returns:
            JSON array decoded as a list.

        Raises:
            GitHubAPIError: If the request fails or the payload is not a JSON array.
        """
        payload = await self._fetch_repository_json(owner, repository, endpoint)
        if not isinstance(payload, list):
            raise GitHubAPIError(HTTPStatus.BAD_GATEWAY, DEFAULT_GITHUB_ERROR_DETAIL)
        return payload
