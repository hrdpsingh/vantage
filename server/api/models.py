from sqlmodel import SQLModel


class RepositoryResponse(SQLModel):
    logo: str
    name: str
    stars: int
    issue_count: int
    fork_count: int
    repository_link: str
    repository_size: int
