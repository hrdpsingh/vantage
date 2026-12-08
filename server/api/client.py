from http import HTTPStatus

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


async def fetch_repository_response(
    owner: str, repository: str, endpoint: str = ""
) -> httpx2.Response:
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

    return response
