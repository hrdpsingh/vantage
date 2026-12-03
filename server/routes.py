import os

import httpx2
from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException, Request
from models import (
    CommitActivity,
    Contributors,
    Languages,
    Overview,
    Profile,
    PunchCard,
)
from pydantic import BaseModel, HttpUrl
from services import compute_percentages, format_date, html_url

router = APIRouter()

load_dotenv()
token = {"value": os.environ.get("GITHUB_PAT", "")}


def github_headers() -> dict[str, str]:
    headers: dict[str, str] = {}
    if token["value"]:
        headers["Authorization"] = f"Bearer {token['value']}"
    return headers

timeout = 20


@router.get("/{username}/{repository}/overview", response_model=Overview)
async def get_overview(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}",
        headers=github_headers(),
        timeout=timeout,
    )
    data = response.json()
    data["updated_at"] = format_date(data["updated_at"])
    data["avatar_url"] = data["owner"]["avatar_url"]
    data["size"] = round(data["size"] / (1024**2), 2)

    return data


@router.get("/{username}/{repository}/commit-activity", response_model=CommitActivity)
async def get_commit_activity(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}/stats/commit_activity",
        headers=github_headers(),
        timeout=timeout,
    )
    data = response.json()
    for index, item in enumerate(data):
        item["index"] = index

    return data


@router.get("/{username}/{repository}/contributors", response_model=Contributors)
async def get_contributors(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}/stats/contributors",
        headers=github_headers(),
        timeout=timeout,
    )
    data = response.json()
    data = data[::-1][:10]

    return data


@router.get("/{username}/{repository}/languages", response_model=Languages)
async def get_languages(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}/languages",
        headers=github_headers(),
        timeout=timeout,
    )
    data = compute_percentages(response.json())

    return data


@router.get("/{username}/{repository}/punch-card", response_model=PunchCard)
async def get_punch_card(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}/stats/punch_card",
        headers=github_headers(),
        timeout=timeout,
    )
    data = response.json()
    keys = ["day", "hour", "count"]
    result = [dict(zip(keys, item)) for item in data]

    return result


@router.get("/{username}/{repository}/profile", response_model=Profile)
async def get_profile(request: Request, username: str, repository: str):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        f"https://api.github.com/repos/{username}/{repository}/community/profile",
        headers=github_headers(),
        timeout=timeout,
    )
    data = response.json()

    files: dict[str, dict[str, HttpUrl] | None] = data.get("files") or {}

    return Profile(
        documentation=data.get("documentation"),
        code_of_conduct=html_url(files, "code_of_conduct"),
        license=html_url(files, "license"),
        readme=html_url(files, "readme"),
        issue_template=html_url(files, "issue_template"),
        pull_request_template=html_url(files, "pull_request_template"),
    )


class PatInput(BaseModel):
    token: str


class RateLimit(BaseModel):
    limit: int
    remaining: int
    reset: int


@router.post("/pat", response_model=RateLimit)
async def set_pat(request: Request, input: PatInput):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        "https://api.github.com/rate_limit",
        headers={"Authorization": f"Bearer {input.token}"},
        timeout=timeout,
    )
    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="Invalid GitHub token")

    token["value"] = input.token
    core = response.json()["resources"]["core"]

    return RateLimit(
        limit=core["limit"],
        remaining=core["remaining"],
        reset=core["reset"],
    )


@router.get("/rate-limit", response_model=RateLimit)
async def get_rate_limit(request: Request):
    client: httpx2.AsyncClient = request.app.state.client
    response = await client.get(
        "https://api.github.com/rate_limit",
        headers=github_headers(),
        timeout=timeout,
    )
    if response.status_code != 200:
        raise HTTPException(status_code=400, detail="GitHub rejected the request")

    core = response.json()["resources"]["core"]

    return RateLimit(
        limit=core["limit"],
        remaining=core["remaining"],
        reset=core["reset"],
    )
