from sqlmodel import SQLModel


class RepositoryResponse(SQLModel):
    logo: str
    name: str
