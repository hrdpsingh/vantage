from collections.abc import Awaitable, Callable, Iterator
from typing import Any, Protocol

import httpx2
import pytest
from fastapi import status
from fastapi.testclient import TestClient

from api.client import GITHUB_REPOSITORIES_URL
from app import CORS_ORIGINS_ENV_VAR, create_app

DEFAULT_TEST_CORS_ORIGINS = "http://localhost:5173"

type AsyncTransportHandler = Callable[
    [httpx2.AsyncHTTPTransport, httpx2.Request],
    Awaitable[httpx2.Response],
]
type JsonPayload = dict[str, Any] | list[Any]


class PatchHttpTransport(Protocol):
    def __call__(self, handler: AsyncTransportHandler) -> None: ...


class MockGitHubEndpoint(Protocol):
    def __call__(
        self,
        repository_path: str,
        payload: JsonPayload,
        status_code: int = status.HTTP_200_OK,
    ) -> None: ...


@pytest.fixture
def client(monkeypatch: pytest.MonkeyPatch) -> Iterator[TestClient]:
    monkeypatch.setenv(CORS_ORIGINS_ENV_VAR, DEFAULT_TEST_CORS_ORIGINS)
    with TestClient(create_app()) as test_client:
        yield test_client


@pytest.fixture
def patch_http_transport(monkeypatch: pytest.MonkeyPatch) -> PatchHttpTransport:
    def _patch(handler: AsyncTransportHandler) -> None:
        monkeypatch.setattr(httpx2.AsyncHTTPTransport, "handle_async_request", handler)

    return _patch


@pytest.fixture
def mock_github_endpoint(
    patch_http_transport: PatchHttpTransport,
) -> MockGitHubEndpoint:
    def _mock(
        repository_path: str,
        payload: JsonPayload,
        status_code: int = status.HTTP_200_OK,
    ) -> None:
        expected_url = f"{GITHUB_REPOSITORIES_URL}/{repository_path}"

        async def handle_async_request(
            self: httpx2.AsyncHTTPTransport, request: httpx2.Request
        ) -> httpx2.Response:
            assert (request.method, str(request.url)) == ("GET", expected_url)
            return httpx2.Response(status_code, json=payload, request=request)

        patch_http_transport(handle_async_request)

    return _mock
