"""FastAPI application factory and CORS configuration for the Vantage server."""

import os
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from urllib.parse import urlsplit

import httpx2
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from api.client import GitHubAPIError
from api.routes import repository_router

APP_TITLE = "Vantage"
CORS_ORIGINS_ENV_VAR = "CORS_ORIGINS"
CORS_ORIGIN_SEPARATOR = ","
ALLOWED_CORS_SCHEMES = frozenset({"http", "https"})
ALLOWED_CORS_METHODS = ("GET",)
FORBIDDEN_ORIGIN_DELIMITERS = ("?", "#")
ERROR_DETAIL_KEY = "detail"


def _validate_cors_origin(origin: str) -> str:
    """Validate a single CORS origin string.

    Args:
        origin: Trimmed origin string from ``CORS_ORIGINS``.

    Returns:
        The validated origin string.

    Raises:
        ValueError: If the origin is empty, uses an unsupported scheme, lacks a
            host, has an invalid port, or includes userinfo, a path, a query,
            a fragment, or internal whitespace.
    """
    if not origin or any(character.isspace() for character in origin):
        raise ValueError(f"Invalid CORS origin: {origin!r}")

    parsed = urlsplit(origin)
    # Accessing .port validates port syntax and range (0-65535).
    _ = parsed.port

    has_valid_scheme = parsed.scheme in ALLOWED_CORS_SCHEMES
    has_host = bool(parsed.hostname)
    has_userinfo = parsed.username is not None or parsed.password is not None
    has_extra_components = bool(
        parsed.path
        or any(delimiter in origin for delimiter in FORBIDDEN_ORIGIN_DELIMITERS)
    )

    if not has_valid_scheme or not has_host or has_userinfo or has_extra_components:
        raise ValueError(f"Invalid CORS origin: {origin!r}")

    return origin


def parse_cors_origins(raw_origins: str | None) -> list[str]:
    """Parse and validate a comma-separated ``CORS_ORIGINS`` value.

    Args:
        raw_origins: Raw environment variable value for ``CORS_ORIGINS``.

    Returns:
        List of validated origin strings.

    Raises:
        ValueError: If ``raw_origins`` is missing, blank, or contains any
            malformed origin entry.
    """
    if raw_origins is None or not raw_origins.strip():
        raise ValueError(f"{CORS_ORIGINS_ENV_VAR} must be set to valid origin(s).")

    return [
        _validate_cors_origin(entry.strip())
        for entry in raw_origins.split(CORS_ORIGIN_SEPARATOR)
    ]


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None]:
    """Manage the shared HTTP client lifecycle for the FastAPI application.

    Args:
        application: FastAPI application instance receiving startup state.

    Yields:
        None once the shared ``httpx2.AsyncClient`` is attached to application
        state.
    """
    async with httpx2.AsyncClient() as http_client:
        application.state.http_client = http_client
        yield


def create_app() -> FastAPI:
    """Create and configure the Vantage FastAPI application.

    Validates ``CORS_ORIGINS`` from the environment, attaches CORS middleware,
    registers exception handlers, and mounts the repository router.

    Returns:
        Configured ``FastAPI`` application instance.
    """
    cors_origins = parse_cors_origins(os.getenv(CORS_ORIGINS_ENV_VAR))
    application = FastAPI(title=APP_TITLE, lifespan=lifespan)

    application.add_middleware(
        CORSMiddleware,
        allow_origins=cors_origins,
        allow_methods=ALLOWED_CORS_METHODS,
    )

    @application.exception_handler(GitHubAPIError)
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
            content={ERROR_DETAIL_KEY: error.detail},
        )

    application.include_router(repository_router)
    return application
