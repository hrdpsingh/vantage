from sqlmodel import SQLModel


class RepositoryResponse(SQLModel):
    logo: str
    name: str
    stars: int
    issue_count: int
    fork_count: int
    repository_link: str
    repository_size: int


class HourlyCommitFrequencyResponse(SQLModel):
    sunday: list[int]
    monday: list[int]
    tuesday: list[int]
    wednesday: list[int]
    thursday: list[int]
    friday: list[int]
    saturday: list[int]


class CommunityFilesResponse(SQLModel):
    readme: bool
    license: bool
    contributing: bool
    code_of_conduct: bool
    issue_template: bool
    pull_request_template: bool


class WeeklyCommitFrequencyEntry(SQLModel):
    week: str
    commits: int


class RepositoryContributor(SQLModel):
    username: str
    avatar_url: str
    profile_url: str
    commits: int
