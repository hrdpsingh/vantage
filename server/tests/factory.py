from typing import Annotated

from polyfactory.factories.pydantic_factory import ModelFactory
from pydantic import BaseModel, Field, HttpUrl, NonNegativeInt, PositiveInt

from api.services import DAYS_OF_WEEK, HOURS_PER_DAY

MAX_UNIX_TIMESTAMP = 2_147_483_647
NonEmptyStr = Annotated[str, Field(min_length=1)]


class GitHubOwner(BaseModel):
    login: NonEmptyStr
    avatar_url: HttpUrl
    html_url: HttpUrl


class GitHubRepository(BaseModel):
    name: NonEmptyStr
    owner: GitHubOwner
    html_url: HttpUrl
    stargazers_count: NonNegativeInt
    open_issues_count: NonNegativeInt
    forks_count: NonNegativeInt
    size: NonNegativeInt


class GitHubErrorResponse(BaseModel):
    message: NonEmptyStr
    documentation_url: HttpUrl
    status: NonEmptyStr


class GitHubPunchCardEntry(BaseModel):
    day_index: int = Field(ge=0, le=len(DAYS_OF_WEEK) - 1)
    hour: int = Field(ge=0, le=HOURS_PER_DAY - 1)
    commit_count: NonNegativeInt

    def to_payload(self) -> list[int]:
        return [self.day_index, self.hour, self.commit_count]


class GitHubLanguages(BaseModel):
    languages: dict[NonEmptyStr, PositiveInt] = Field(min_length=1)


class GitHubCommunityFile(BaseModel):
    url: HttpUrl
    html_url: HttpUrl


class GitHubCommunityFiles(BaseModel):
    code_of_conduct: GitHubCommunityFile | None
    contributing: GitHubCommunityFile | None
    issue_template: GitHubCommunityFile | None
    pull_request_template: GitHubCommunityFile | None
    license: GitHubCommunityFile | None
    readme: GitHubCommunityFile | None


class GitHubCommunityProfile(BaseModel):
    health_percentage: int = Field(ge=0, le=100)
    description: str | None
    files: GitHubCommunityFiles


class GitHubCommitActivityEntry(BaseModel):
    days: list[NonNegativeInt] = Field(
        min_length=len(DAYS_OF_WEEK),
        max_length=len(DAYS_OF_WEEK),
    )
    total: NonNegativeInt
    week: int = Field(ge=0, le=MAX_UNIX_TIMESTAMP)


class GitHubContributor(BaseModel):
    login: NonEmptyStr
    avatar_url: HttpUrl
    html_url: HttpUrl
    contributions: PositiveInt


class GitHubRepositoryFactory(ModelFactory[GitHubRepository]):
    pass


class GitHubErrorResponseFactory(ModelFactory[GitHubErrorResponse]):
    pass


class GitHubPunchCardEntryFactory(ModelFactory[GitHubPunchCardEntry]):
    @classmethod
    def build_week(cls) -> list[GitHubPunchCardEntry]:
        return [
            cls.build(day_index=day_index, hour=hour)
            for day_index in range(len(DAYS_OF_WEEK))
            for hour in range(HOURS_PER_DAY)
        ]


class GitHubLanguagesFactory(ModelFactory[GitHubLanguages]):
    pass


class GitHubCommunityProfileFactory(ModelFactory[GitHubCommunityProfile]):
    pass


class GitHubCommitActivityEntryFactory(ModelFactory[GitHubCommitActivityEntry]):
    pass


class GitHubContributorFactory(ModelFactory[GitHubContributor]):
    pass
