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
    async with httpx2.AsyncClient() as http_client:
        application.state.http_client = http_client
        yield


app = FastAPI(title=APP_TITLE, lifespan=lifespan)


@app.exception_handler(GitHubAPIError)
async def handle_github_api_error(
    _request: Request, error: GitHubAPIError
) -> JSONResponse:
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail},
    )


app.include_router(repository_router)
