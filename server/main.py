from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from api.github_client import GitHubAPIError
from api.routes import repository_router

app = FastAPI(title="Vantage")


@app.exception_handler(GitHubAPIError)
async def handle_github_api_error(
    _request: Request, error: GitHubAPIError
) -> JSONResponse:
    return JSONResponse(
        status_code=error.status_code,
        content={"detail": error.detail},
    )


app.include_router(repository_router)
