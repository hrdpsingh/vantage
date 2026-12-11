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
    if not origin or any(character.isspace() for character in origin):
        raise ValueError(f"Invalid CORS origin: {origin!r}")

    parsed = urlsplit(origin)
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
    if raw_origins is None or not raw_origins.strip():
        raise ValueError(f"{CORS_ORIGINS_ENV_VAR} must be set to valid origin(s).")

    return [
        _validate_cors_origin(entry.strip())
        for entry in raw_origins.split(CORS_ORIGIN_SEPARATOR)
    ]


@asynccontextmanager
async def lifespan(application: FastAPI) -> AsyncGenerator[None]:
    async with httpx2.AsyncClient() as http_client:
        application.state.http_client = http_client
        yield


def create_app() -> FastAPI:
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
        return JSONResponse(
            status_code=error.status_code,
            content={ERROR_DETAIL_KEY: error.detail},
        )

    application.include_router(repository_router)
    return application
