from datetime import UTC, datetime

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.client import GITHUB_UNREACHABLE_ERROR_DETAIL
from api.services import (
    DAYS_OF_WEEK,
    HOURS_PER_DAY,
    PERCENTAGE_DECIMAL_PLACES,
    PERCENTAGE_SCALE,
)
from tests.conftest import MockGitHubEndpoint, PatchHttpTransport
from tests.factory import (
    GitHubCommitActivityEntryFactory,
    GitHubCommunityProfileFactory,
    GitHubContributorFactory,
    GitHubErrorResponseFactory,
    GitHubLanguagesFactory,
    GitHubPunchCardEntryFactory,
    GitHubRepositoryFactory,
)

HELLO_WORLD_REPOSITORY = "octocat/Hello-World"
SPOON_KNIFE_REPOSITORY = "octocat/Spoon-Knife"
WEEKS_IN_YEAR = 52
CONTRIBUTOR_BATCH_SIZE = 3


def test_get_repository_returns_repository_details(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    mock_repository = GitHubRepositoryFactory.build()
    mock_github_endpoint(
        repository_path=HELLO_WORLD_REPOSITORY,
        payload=mock_repository.model_dump(mode="json"),
    )

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {
        "logo": str(mock_repository.owner.avatar_url),
        "name": mock_repository.name,
        "stars": mock_repository.stargazers_count,
        "issue_count": mock_repository.open_issues_count,
        "fork_count": mock_repository.forks_count,
        "repository_link": str(mock_repository.html_url),
        "repository_size": mock_repository.size,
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
    mock_not_found_response = GitHubErrorResponseFactory.build(
        status=str(status.HTTP_404_NOT_FOUND),
    )
    mock_github_endpoint(
        repository_path=f"{username}/{repository}",
        payload=mock_not_found_response.model_dump(mode="json"),
        status_code=status.HTTP_404_NOT_FOUND,
    )

    response = client.get(f"/repos/{username}/{repository}")

    assert response.status_code == status.HTTP_404_NOT_FOUND
    assert response.json() == {"detail": mock_not_found_response.message}


def test_get_repository_returns_bad_gateway_when_github_is_unreachable(
    client: TestClient,
    patch_http_transport: PatchHttpTransport,
) -> None:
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
    mock_punch_card_entries = GitHubPunchCardEntryFactory.build_week()
    mock_github_endpoint(
        repository_path=f"{HELLO_WORLD_REPOSITORY}/stats/punch_card",
        payload=[entry.to_payload() for entry in mock_punch_card_entries],
    )

    expected_hourly_commits = {day: [0] * HOURS_PER_DAY for day in DAYS_OF_WEEK}
    for entry in mock_punch_card_entries:
        expected_hourly_commits[DAYS_OF_WEEK[entry.day_index]][entry.hour] = (
            entry.commit_count
        )

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/commits/hourly")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_hourly_commits


def test_get_repository_languages_returns_languages_and_percentages(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    mock_languages = GitHubLanguagesFactory.build().languages
    mock_github_endpoint(
        repository_path=f"{SPOON_KNIFE_REPOSITORY}/languages",
        payload=mock_languages,
    )

    total_bytes = sum(mock_languages.values())
    expected_languages = {
        language: round(
            (byte_count / total_bytes) * PERCENTAGE_SCALE,
            PERCENTAGE_DECIMAL_PLACES,
        )
        for language, byte_count in mock_languages.items()
    }

    response = client.get(f"/repos/{SPOON_KNIFE_REPOSITORY}/languages")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_languages


def test_get_community_files_returns_essential_community_file_statuses(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    mock_community_profile = GitHubCommunityProfileFactory.build()
    mock_github_endpoint(
        repository_path=f"{HELLO_WORLD_REPOSITORY}/community/profile",
        payload=mock_community_profile.model_dump(mode="json"),
    )

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/community/files")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == {
        "readme": mock_community_profile.files.readme is not None,
        "license": mock_community_profile.files.license is not None,
        "contributing": mock_community_profile.files.contributing is not None,
        "code_of_conduct": mock_community_profile.files.code_of_conduct is not None,
        "issue_template": mock_community_profile.files.issue_template is not None,
        "pull_request_template": (
            mock_community_profile.files.pull_request_template is not None
        ),
    }


def test_get_weekly_commit_frequency_returns_previous_year_by_week(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    mock_commit_activity = GitHubCommitActivityEntryFactory.batch(WEEKS_IN_YEAR)
    mock_github_endpoint(
        repository_path=f"{HELLO_WORLD_REPOSITORY}/stats/commit_activity",
        payload=[entry.model_dump(mode="json") for entry in mock_commit_activity],
    )

    expected_weekly_commits = [
        {
            "week": datetime.fromtimestamp(entry.week, tz=UTC).date().isoformat(),
            "commits": entry.total,
        }
        for entry in mock_commit_activity
    ]

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/commits/weekly")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_weekly_commits


def test_get_repository_contributors_returns_contributor_details_and_commit_counts(
    client: TestClient,
    mock_github_endpoint: MockGitHubEndpoint,
) -> None:
    mock_contributors = GitHubContributorFactory.batch(CONTRIBUTOR_BATCH_SIZE)
    mock_github_endpoint(
        repository_path=f"{HELLO_WORLD_REPOSITORY}/contributors",
        payload=[
            contributor.model_dump(mode="json") for contributor in mock_contributors
        ],
    )

    expected_contributors = [
        {
            "username": contributor.login,
            "avatar_url": str(contributor.avatar_url),
            "profile_url": str(contributor.html_url),
            "commits": contributor.contributions,
        }
        for contributor in mock_contributors
    ]

    response = client.get(f"/repos/{HELLO_WORLD_REPOSITORY}/contributors")

    assert response.status_code == status.HTTP_200_OK
    assert response.json() == expected_contributors
