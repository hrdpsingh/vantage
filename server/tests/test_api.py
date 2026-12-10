"""Integration tests for the Vantage FastAPI repository endpoints."""

from datetime import UTC, datetime

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.client import GITHUB_UNREACHABLE_ERROR_DETAIL
from api.services import DAYS_OF_WEEK, HOURS_PER_DAY
from tests.conftest import MockGitHubEndpoint, PatchHttpTransport

HELLO_WORLD_REPOSITORY = "octocat/Hello-World"
SPOON_KNIFE_REPOSITORY = "octocat/Spoon-Knife"


def test_get_repository_returns_repository_details(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify ``GET /repos/{owner}/{repository}`` returns normalized metadata."""
    mock_repository_response = mock_github_endpoint(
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
    mock_github_endpoint: MockGitHubEndpoint,
    username: str,
    repository: str,
) -> None:
    """Verify a 404 response is propagated when owner or repository is missing."""
    mock_not_found_response = mock_github_endpoint(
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
    patch_http_transport: PatchHttpTransport,
) -> None:
    """Verify a 502 response is returned when the GitHub API cannot be reached."""

    async def raise_connect_error(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        raise httpx2.ConnectError("connection failed", request=request)

    patch_http_transport(raise_connect_error)

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}")

    assert response.status_code == status.HTTP_502_BAD_GATEWAY
    assert response.json() == {"detail": GITHUB_UNREACHABLE_ERROR_DETAIL}


def test_get_hourly_commit_frequency_returns_past_week_grouped_by_day_and_hour(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify hourly commit counts are grouped by weekday and 24-hour slots."""
    mock_punch_card_response = mock_github_endpoint(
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
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify repository language byte counts are returned as percentages."""
    mock_github_endpoint(
        repository_path=f"{SPOON_KNIFE_REPOSITORY}/languages",
        mock_filename="languages.json",
    )

    response = client.get(f"/repos/{SPOON_KNIFE_REPOSITORY}/languages")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {"HTML": 58.1, "CSS": 41.9}


def test_get_community_files_returns_essential_community_file_statuses(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify community profile files are mapped to boolean presence flags."""
    mock_github_endpoint(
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
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify weekly commit activity entries are converted to ISO date totals."""
    mock_commit_activity_response = mock_github_endpoint(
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
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    """Verify contributor records are mapped to profile links and commit counts."""
    mock_contributors_response = mock_github_endpoint(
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
