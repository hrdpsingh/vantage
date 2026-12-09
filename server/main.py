"""FastAPI application entry point for the Vantage server."""

from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager

import httpx2
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from api.client import GitHubAPIError
from api.routes import repository_router

APP_TITLE = "Vantage"


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None]:
    """Manage the shared HTTP client lifecycle for the application.

    Args:
        application: FastAPI application instance receiving the shared HTTP client.

    Yields:
        None once the shared ``httpx2.AsyncClient`` is attached to application state.
    """
    async with httpx2.AsyncClient() as http_client:
        application.state.http_client = http_client
        yield


app = FastAPI(title=APP_TITLE, lifespan=lifespan)


@app.exception_handler(GitHubAPIError)
async def handle_github_api_error(
    _request: Request, error: GitHubAPIError
) -> JSONResponse:
    """Convert a ``GitHubAPIError`` into a JSON error response.

    Args:
        _request: Incoming FastAPI request (unused).
        error: GitHub API error raised during request handling.

    Returns:
        JSON response containing the error detail and upstream status code.
    """
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail},
    )


app.include_router(repository_router)
