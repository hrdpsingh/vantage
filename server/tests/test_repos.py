import json
from pathlib import Path

import httpx2
import pytest
from fastapi.testclient import TestClient

from main import app

MOCK_GITHUB_REPO_PATH = (
    Path(__file__).resolve().parent.parent / "mocks" / "github_repo_response.json"
)


def test_get_repo_returns_logo_and_name(monkeypatch: pytest.MonkeyPatch) -> None:
    mock_repo_data = json.loads(MOCK_GITHUB_REPO_PATH.read_text(encoding="utf-8"))
    expected_url = "https://api.github.com/repos/octocat/Hello-World"

    def handle_request(
        self: httpx2.HTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        if request.method == "GET" and str(request.url) == expected_url:
            return httpx2.Response(200, json=mock_repo_data, request=request)
        raise AssertionError(f"Unexpected HTTP request: {request.method} {request.url}")

    async def handle_async_request(
        self: httpx2.AsyncHTTPTransport, request: httpx2.Request
    ) -> httpx2.Response:
        if request.method == "GET" and str(request.url) == expected_url:
            return httpx2.Response(200, json=mock_repo_data, request=request)
        raise AssertionError(f"Unexpected HTTP request: {request.method} {request.url}")

    monkeypatch.setattr(httpx2.HTTPTransport, "handle_request", handle_request)
    monkeypatch.setattr(
        httpx2.AsyncHTTPTransport, "handle_async_request", handle_async_request
    )

    client = TestClient(app)
    response = client.get("/repos/octocat/Hello-World")

    assert response.status_code == 200
    assert response.json() == {
        "logo": mock_repo_data["owner"]["avatar_url"],
        "name": mock_repo_data["name"],
    }
