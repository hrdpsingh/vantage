"""FastAPI dependency providers for HTTP, GitHub, and repository services."""

from collections.abc import AsyncIterator
from typing import Annotated

import httpx2
from fastapi import Depends, Request

from api.client import GitHubClient
from api.services import RepositoryService


async def get_http_client(request: Request) -> AsyncIterator[httpx2.AsyncClient]:
    """Yield the shared HTTP client from app state or a temporary fallback client.

    Args:
        request: Current FastAPI request used to access application state.

    Yields:
        An active ``httpx2.AsyncClient`` instance.
    """
    http_client: httpx2.AsyncClient | None = getattr(
        request.app.state, "http_client", None
    )
    if http_client is not None:
        yield http_client
        return

    async with httpx2.AsyncClient() as fallback_http_client:
        yield fallback_http_client


HTTPClientDependency = Annotated[httpx2.AsyncClient, Depends(get_http_client)]


async def get_github_client(http_client: HTTPClientDependency) -> GitHubClient:
    """Create a ``GitHubClient`` backed by the injected HTTP client.

    Args:
        http_client: Shared or fallback async HTTP client.

    Returns:
        Configured ``GitHubClient`` instance.
    """
    return GitHubClient(http_client)


GitHubClientDependency = Annotated[GitHubClient, Depends(get_github_client)]


async def get_repository_service(
    github_client: GitHubClientDependency,
) -> RepositoryService:
    """Create a ``RepositoryService`` backed by the injected GitHub client.

    Args:
        github_client: GitHub API client dependency.

    Returns:
        Configured ``RepositoryService`` instance.
    """
    return RepositoryService(github_client)


RepositoryServiceDependency = Annotated[
    RepositoryService, Depends(get_repository_service)
]
