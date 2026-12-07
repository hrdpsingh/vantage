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
