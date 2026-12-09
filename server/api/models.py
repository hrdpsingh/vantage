"""Pydantic response models for repository dashboard endpoints."""

from pydantic import BaseModel


class RepositoryResponse(BaseModel):
    """Summary metadata for a GitHub repository."""

    logo: str
    name: str
    stars: int
    issue_count: int
    fork_count: int
    repository_link: str
    repository_size: int


class HourlyCommitFrequencyResponse(BaseModel):
    """Hourly commit counts grouped by day of the week (24 hours per day)."""

    sunday: list[int]
    monday: list[int]
    tuesday: list[int]
    wednesday: list[int]
    thursday: list[int]
    friday: list[int]
    saturday: list[int]


class CommunityFilesResponse(BaseModel):
    """Presence flags for standard GitHub community health files."""

    readme: bool
    license: bool
    contributing: bool
    code_of_conduct: bool
    issue_template: bool
    pull_request_template: bool


class WeeklyCommitFrequencyEntry(BaseModel):
    """Total commit count for a single week."""

    week: str
    commits: int


class RepositoryContributor(BaseModel):
    """Profile details and commit count for a repository contributor."""

    username: str
    avatar_url: str
    profile_url: str
    commits: int
