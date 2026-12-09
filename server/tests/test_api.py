"""Integration tests for the Vantage FastAPI repository endpoints."""

import json
from collections.abc import Awaitable, Callable, Iterator
from datetime import UTC, datetime
from pathlib import Path
from typing import Any

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.client import (
    GITHUB_REPOSITORIES_URL,
    GITHUB_UNREACHABLE_ERROR_DETAIL,
)
from api.services import DAYS_OF_WEEK, HOURS_PER_DAY
from main import app

MOCKS_DIRECTORY = Path(__file__).resolve().parent / "mocks"
HELLO_WORLD_REPOSITORY = "octocat/Hello-World"
SPOON_KNIFE_REPOSITORY = "octocat/Spoon-Knife"


def _load_mock_response(filename: str) -> dict[str, Any] | list[Any]:
    """Load a saved JSON mock response from the tests mocks directory.

    Args:
        filename: Name of the JSON fixture file to read.

    Returns:
        Parsed JSON payload as a dictionary or list.
    """
    return json.loads((MOCKS_DIRECTORY / filename).read_text("utf-8"))


def _patch_http_transport(
    monkeypatch: pytest.MonkeyPatch,
    handler: Callable[
        [httpx2.AsyncHTTPTransport, httpx2.Request], Awaitable[httpx2.Response]
    ],
) -> None:
    """Replace ``httpx2.AsyncHTTPTransport.handle_async_request`` with a fake handler.

    Args:
        monkeypatch: Pytest monkeypatch fixture.
        handler: Async callable simulating HTTP transport responses.
    """
    monkeypatch.setattr(httpx2.AsyncHTTPTransport, "handle_async_request", handler)


def _mock_github_endpoint(
    monkeypatch: pytest.MonkeyPatch,
    repository_path: str,
    mock_filename: str,
    status_code: int = status.HTTP_200_OK,
) -> dict[str, Any] | list[Any]:
    """Mock a GitHub repository API endpoint using a saved JSON fixture.

    Args:
        monkeypatch: Pytest monkeypatch fixture.
        repository_path: Relative path appended to ``GITHUB_REPOSITORIES_URL``.
        mock_filename: JSON fixture filename inside the mocks directory.
        status_code: HTTP status code to return from the mocked transport.

    Returns:
        Parsed JSON payload returned by the mocked endpoint.
    """
    payload = _load_mock_response(mock_filename)
    expected_url = f"{GITHUB_REPOSITORIES_URL}/{repository_path}"

    async def handle_async_request(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        """Verify the request URL and return the mocked JSON response."""
        assert (request.method, str(request.url)) == ("GET", expected_url)
        return httpx2.Response(status_code, json=payload, request=request)

    _patch_http_transport(monkeypatch, handle_async_request)
    return payload


@pytest.fixture
def client() -> Iterator[TestClient]:
    """Provide a FastAPI ``TestClient`` with application lifespan enabled.

    Yields:
        Active ``TestClient`` bound to the Vantage FastAPI app.
    """
    with TestClient(app) as test_client:
        yield test_client


def test_get_repository_returns_repository_details(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify ``GET /repos/{owner}/{repository}`` returns normalized metadata."""
    mock_repository_response = _mock_github_endpoint(
        monkeypatch,
        repository_path=HELLO_WORLD_REPOSITORY,
        mock_filename="repository.json",
    )
    assert isinstance(mock_repository_response, dict)

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {
        "logo": mock_repository_response["owner"]["avatar_url"],
        "name": mock_repository_response["name"],
        "stars": mock_repository_response["stargazers_count"],
        "issue_count": mock_repository_response["open_issues_count"],
        "fork_count": mock_repository_response["forks_count"],
        "repository_link": mock_repository_response["html_url"],
        "repository_size": mock_repository_response["size"],
    }


@pytest.mark.parametrize(
    ("username", "repository"),
    [
        ("nonexistent-user", "Hello-World"),
        ("octocat", "nonexistent-repository"),
    ],
)
def test_get_repository_returns_not_found_for_invalid_username_or_repository(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
    username: str,
    repository: str,
) -> None:
    """Verify a 404 response is propagated when owner or repository is missing."""
    mock_not_found_response = _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{username}/{repository}",
        mock_filename="repository_not_found.json",
        status_code=status.HTTP_404_NOT_FOUND,
    )
    assert isinstance(mock_not_found_response, dict)

    response = client.get(f"/repos/{username}/{repository}")

    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert response.json() == {"detail": mock_not_found_response["message"]}


def test_get_repository_returns_bad_gateway_when_github_is_unreachable(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify a 502 response is returned when the GitHub API cannot be reached."""

    async def handle_async_request(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        """Simulate a network connection failure."""
        raise httpx2.ConnectError("connection failed", request=request)

    _patch_http_transport(monkeypatch, handle_async_request)

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}")

    assert response.status_code == status.HTTP_502_BAD_GATEWAY
    assert response.json() == {"detail": GITHUB_UNREACHABLE_ERROR_DETAIL}


def test_get_hourly_commit_frequency_returns_past_week_grouped_by_day_and_hour(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify hourly commit counts are grouped by weekday and 24-hour slots."""
    mock_punch_card_response = _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{HELLO_WORLD_REPOSITORY}/stats/punch_card",
        mock_filename="punch_card.json",
    )
    assert isinstance(mock_punch_card_response, list)

    expected_hourly_commits = {day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK}
    for day_index, hour, commit_count in mock_punch_card_response:
        expected_hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/commits/hourly")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_hourly_commits


def test_get_repository_languages_returns_languages_and_percentages(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify repository language byte counts are returned as percentages."""
    _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{SPOON_KNIFE_REPOSITORY}/languages",
        mock_filename="languages.json",
    )

    response = client.get(f"/repos/{SPOON_KNIFE_REPOSITORY}/languages")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {"HTML": 58.1, "CSS": 41.9}


def test_get_community_files_returns_essential_community_file_statuses(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify community profile files are mapped to boolean presence flags."""
    _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{HELLO_WORLD_REPOSITORY}/community/profile",
        mock_filename="community_profile.json",
    )

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/community/files")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {
        "readme": True,
        "license": False,
        "contributing": False,
        "code_of_conduct": False,
        "issue_template": False,
        "pull_request_template": False,
    }


def test_get_weekly_commit_frequency_returns_previous_year_by_week(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify weekly commit activity entries are converted to ISO date totals."""
    mock_commit_activity_response = _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{HELLO_WORLD_REPOSITORY}/stats/commit_activity",
        mock_filename="commit_activity.json",
    )
    assert isinstance(mock_commit_activity_response, list)

    expected_weekly_commits = [
        {
            "week": datetime.fromtimestamp(entry["week"], tz=UTC).date().isoformat(),
            "commits": entry["total"],
        }
        for entry in mock_commit_activity_response
    ]

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/commits/weekly")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_weekly_commits


def test_get_repository_contributors_returns_contributor_details_and_commit_counts(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify contributor records are mapped to profile links and commit counts."""
    mock_contributors_response = _mock_github_endpoint(
        monkeypatch,
        repository_path=f"{HELLO_WORLD_REPOSITORY}/contributors",
        mock_filename="contributors.json",
    )
    assert isinstance(mock_contributors_response, list)

    expected_contributors = [
        {
            "username": contributor["login"],
            "avatar_url": contributor["avatar_url"],
            "profile_url": contributor["html_url"],
            "commits": contributor["contributions"],
        }
        for contributor in mock_contributors_response
    ]

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/contributors")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_contributors
