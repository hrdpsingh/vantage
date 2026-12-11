from collections.abc import AsyncIterator
from typing import Annotated

import httpx2
from fastapi import Depends, Request

from api.client import GitHubClient
from api.services import RepositoryService


async def get_http_client(request: Request) -> AsyncIterator[httpx2.AsyncClient]:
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
    return GitHubClient(http_client)


GitHubClientDependency = Annotated[GitHubClient, Depends(get_github_client)]


async def get_repository_service(
    github_client: GitHubClientDependency,
) -> RepositoryService:
    return RepositoryService(github_client)


RepositoryServiceDependency = Annotated[
    RepositoryService, Depends(get_repository_service)
]
