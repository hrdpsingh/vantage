"""Shared pytest fixtures for Vantage FastAPI server tests.

Centralizes FastAPI client lifecycle management and ``httpx2`` transport mocking
so tests exercise the full request pipeline without hitting rate-limited GitHub
endpoints.
"""

import json
from collections.abc import Awaitable, Callable, Iterator
from pathlib import Path
from typing import Any, Protocol

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.client import GITHUB_REPOSITORIES_URL
from app import CORS_ORIGINS_ENV_VAR, create_app

MOCKS_DIRECTORY = Path(__file__).resolve().parent / "mocks"
DEFAULT_TEST_CORS_ORIGINS = "http://localhost:5173"

type AsyncTransportHandler = Callable[
    [httpx2.AsyncHTTPTransport, httpx2.Request],
    Awaitable[httpx2.Response],
]
type JsonPayload = dict[str, Any] | list[Any]


class PatchHttpTransport(Protocol):
    """Callable protocol for replacing the ``httpx2`` async transport handler."""

    def __call__(self, handler: AsyncTransportHandler) -> None:
        """Patch ``httpx2.AsyncHTTPTransport.handle_async_request``."""
        ...


class MockGitHubEndpoint(Protocol):
    """Callable protocol for mocking a GitHub API endpoint with a JSON fixture."""

    def __call__(
        self,
        repository_path: str,
        mock_filename: str,
        status_code: int = status.HTTP_200_OK,
    ) -> JsonPayload:
        """Mock a GitHub endpoint and return the parsed fixture payload."""
        ...


def _load_mock_response(filename: str) -> JsonPayload:
    """Load a stored GitHub JSON response from ``server/tests/mocks``.

    Args:
        filename: Name of the JSON fixture file to read.

    Returns:
        Parsed JSON payload from the fixture file.
    """
    return json.loads((MOCKS_DIRECTORY / filename).read_text("utf-8"))


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    """Provide a FastAPI ``TestClient`` with application lifespan enabled.

    Configures a valid default ``CORS_ORIGINS`` value and uses the context
    manager so startup and shutdown hooks run per test and app-managed
    resources (such as the shared HTTP client) are initialized and cleaned up
    cleanly.

    Args:
        monkeypatch: Pytest monkeypatch fixture scoped to the current test.

    Yields:
        Active ``TestClient`` bound to the Vantage FastAPI app.
    """
    monkeypatch.setenv(CORS_ORIGINS_ENV_VAR, DEFAULT_TEST_CORS_ORIGINS)
    with TestClient(create_app()) as test_client:
        yield test_client


@pytest.fixture
def patch_http_transport(monkeypatch: pytest.MonkeyPatch) -> PatchHttpTransport:
    """Provide a helper to intercept outbound ``httpx2`` requests at the transport layer.

    Patching the transport rather than higher-level client wrappers keeps request
    construction, headers, and error handling under test while preventing real
    network I/O.

    Args:
        monkeypatch: Pytest monkeypatch fixture scoped to the current test.

    Returns:
        Callable that installs a custom async transport handler.
    """

    def _patch(handler: AsyncTransportHandler) -> None:
        monkeypatch.setattr(httpx2.AsyncHTTPTransport, "handle_async_request", handler)

    return _patch


@pytest.fixture
def mock_github_endpoint(
    patch_http_transport: PatchHttpTransport,
) -> MockGitHubEndpoint:
    """Provide a helper that replays stored GitHub API fixtures for a given path.

    Replaying recorded responses keeps tests deterministic and immune to GitHub
    API rate limits while still asserting the exact upstream HTTP method and URL.

    Args:
        patch_http_transport: Fixture used to install the fake transport handler.

    Returns:
        Callable that mocks a GitHub repository endpoint and returns its payload.
    """

    def _mock(
        repository_path: str,
        mock_filename: str,
        status_code: int = status.HTTP_200_OK,
    ) -> JsonPayload:
        payload = _load_mock_response(mock_filename)
        expected_url = f"{GITHUB_REPOSITORIES_URL}/{repository_path}"

        async def handle_async_request(
            self: httpx2.AsyncHTTPTransport, request: httpx2.Request
        ) -> httpx2.Response:
            assert (request.method, str(request.url)) == ("GET", expected_url)
            return httpx2.Response(status_code, json=payload, request=request)

        patch_http_transport(handle_async_request)
        return payload

    return _mock
