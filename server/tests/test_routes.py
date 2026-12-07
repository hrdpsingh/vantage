import json
from pathlib import Path

import httpx2
import pytest
from fastapi.testclient import TestClient

from main import app

MOCK_REPOSITORY_RESPONSE_PATH = (
    Path(__file__).resolve().parents[1] / "mocks/github_repo_response.json"
)


def test_get_repository_returns_logo_and_name(monkeypatch: pytest.MonkeyPatch) -> None:
    mock_repository_response = json.loads(
        MOCK_REPOSITORY_RESPONSE_PATH.read_text("utf-8")
    )
    expected_url = "https://api.github.com/repos/octocat/Hello-World"

    async def handle_async_request(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        assert (request.method, str(request.url)) == ("GET", expected_url)
        return httpx2.Response(200, json=mock_repository_response, request=request)

    monkeypatch.setattr(
        httpx2.AsyncHTTPTransport, "handle_async_request", handle_async_request
    )

    response = TestClient(app).get("/repos/octocat/Hello-World")

    assert response.status_code == 200
    assert response.json() == {
        "logo": mock_repository_response["owner"]["avatar_url"],
        "name": mock_repository_response["name"],
    }
