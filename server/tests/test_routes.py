import json
from pathlib import Path
from typing import Any

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.services import (
    DAYS_OF_WEEK,
    GITHUB_REPOSITORIES_URL,
    HOURS_PER_DAY,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_SCALE,
)
from main import app

MOCKS_DIRECTORY = Path(__file__).resolve().parent / "mocks"


def _load_mock_response(filename: str) -> dict[str, Any] | list[Any]:
    return json.loads((MOCKS_DIRECTORY / filename).read_text("utf-8"))


def _mock_github_get_response(
    monkeypatch: pytest.MonkeyPatch,
    expected_url: str,
    status_code: int,
    payload: dict[str, Any] | list[Any],
) -> None:
    async def handle_async_request(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        assert (request.method, str(request.url)) == ("GET", expected_url)
        return httpx2.Response(status_code, json=payload, request=request)

    monkeypatch.setattr(
        httpx2.AsyncHTTPTransport, "handle_async_request", handle_async_request
    )


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def test_get_repository_returns_repository_details(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_repository_response = _load_mock_response("github_repo_response.json")
    assert isinstance(mock_repository_response, dict)
    _mock_github_get_response(
        monkeypatch,
        expected_url=f"{GITHUB_REPOSITORIES_URL}/octocat/Hello-World",
        status_code=status.HTTP_200_OK,
        payload=mock_repository_response,
    )

    response = client.get("/repos/octocat/Hello-World")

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
    mock_not_found_response = _load_mock_response("github_repo_not_found_response.json")
    assert isinstance(mock_not_found_response, dict)
    _mock_github_get_response(
        monkeypatch,
        expected_url=f"{GITHUB_REPOSITORIES_URL}/{username}/{repository}",
        status_code=status.HTTP_404_NOT_FOUND,
        payload=mock_not_found_response,
    )

    response = client.get(f"/repos/{username}/{repository}")

    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert response.json() == {"detail": mock_not_found_response["message"]}


def test_get_hourly_commit_frequency_returns_past_week_grouped_by_day_and_hour(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_punch_card_response = _load_mock_response("github_punch_card_response.json")
    assert isinstance(mock_punch_card_response, list)
    _mock_github_get_response(
        monkeypatch,
        expected_url=f"{GITHUB_REPOSITORIES_URL}/octocat/Hello-World/stats/punch_card",
        status_code=status.HTTP_200_OK,
        payload=mock_punch_card_response,
    )

    expected_hourly_commits = {day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK}
    for day_index, hour, commit_count in mock_punch_card_response:
        expected_hourly_commits[DAYS_OF_WEEK[day_index]][hour] = commit_count

    response = client.get("/repos/octocat/Hello-World/commits/hourly")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_hourly_commits


def test_get_repository_languages_returns_languages_and_percentages(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_languages_response = _load_mock_response("github_languages_response.json")
    assert isinstance(mock_languages_response, dict)
    _mock_github_get_response(
        monkeypatch,
        expected_url=f"{GITHUB_REPOSITORIES_URL}/octocat/Spoon-Knife/languages",
        status_code=status.HTTP_200_OK,
        payload=mock_languages_response,
    )

    total_bytes = sum(mock_languages_response.values())
    expected_languages = {
        language: round(
            (byte_count / total_bytes) * PERCENTAGE_SCALE,
            PERCENTAGE_DECIMAL_PLACES,
        )
        for language, byte_count in mock_languages_response.items()
    }

    response = client.get("/repos/octocat/Spoon-Knife/languages")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_languages


def test_get_community_files_returns_essential_community_file_statuses(
    client: TestClient,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    mock_community_profile_response = _load_mock_response(
        "github_community_profile_response.json"
    )
    assert isinstance(mock_community_profile_response, dict)
    _mock_github_get_response(
        monkeypatch,
        expected_url=f"{GITHUB_REPOSITORIES_URL}/octocat/Hello-World/community/profile",
        status_code=status.HTTP_200_OK,
        payload=mock_community_profile_response,
    )

    community_files = mock_community_profile_response["files"]
    expected_community_file_statuses = {
        "readme": community_files["readme"] is not None,
        "license": community_files["license"] is not None,
        "contributing": community_files["contributing"] is not None,
        "code_of_conduct": community_files["code_of_conduct"] is not None,
        "issue_template": community_files["issue_template"] is not None,
        "pull_request_template": community_files["pull_request_template"] is not None,
    }

    response = client.get("/repos/octocat/Hello-World/community/files")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_community_file_statuses
