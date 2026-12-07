from sqlmodel import SQLModel


class RepoResponse(SQLModel):
    logo: str
    name: str
