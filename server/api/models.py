from pydantic import BaseModel


class RepositoryResponse(BaseModel):
    logo: str
    name: str
    stars: int
    issue_count: int
    fork_count: int
    repository_link: str
    repository_size: int


class HourlyCommitFrequencyResponse(BaseModel):
    sunday: list[int]
    monday: list[int]
    tuesday: list[int]
    wednesday: list[int]
    thursday: list[int]
    friday: list[int]
    saturday: list[int]


class CommunityFilesResponse(BaseModel):
    readme: bool
    license: bool
    contributing: bool
    code_of_conduct: bool
    issue_template: bool
    pull_request_template: bool


class WeeklyCommitFrequencyEntry(BaseModel):
    week: str
    commits: int


class RepositoryContributor(BaseModel):
    username: str
    avatar_url: str
    profile_url: str
    commits: int
