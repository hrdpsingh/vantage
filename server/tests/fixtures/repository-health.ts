import type { RepositoryHealth, RepositoryHealthFiles } from "../../src/models/repository.ts";
import { DEFAULT_REPOSITORY } from "./repository.ts";

interface GitHubCommunityHealthFileFixture {
  url: string;
  html_url: string;
}

interface GitHubCodeOfConductFixture {
  key: string;
  name: string;
  url: string;
  html_url: string | null;
}

interface GitHubCommunityLicenseFixture {
  key: string;
  name: string;
  spdx_id: string | null;
  url: string | null;
  node_id: string;
  html_url?: string;
}

interface GitHubRepositoryCommunityProfileFilesFixture {
  code_of_conduct: GitHubCodeOfConductFixture | null;
  code_of_conduct_file: GitHubCommunityHealthFileFixture | null;
  license: GitHubCommunityLicenseFixture | null;
  contributing: GitHubCommunityHealthFileFixture | null;
  readme: GitHubCommunityHealthFileFixture | null;
  issue_template: GitHubCommunityHealthFileFixture | null;
  pull_request_template: GitHubCommunityHealthFileFixture | null;
}

interface GitHubRepositoryCommunityProfileFixture {
  health_percentage: number;
  description: string | null;
  documentation: string | null;
  files: GitHubRepositoryCommunityProfileFilesFixture;
  updated_at: string | null;
  content_reports_enabled?: boolean;
}

interface GitHubRepositoryCommunityProfileOverrides extends Omit<
  Partial<GitHubRepositoryCommunityProfileFixture>,
  "files"
> {
  files?: Partial<GitHubRepositoryCommunityProfileFilesFixture>;
}

interface RepositoryHealthOverrides extends Omit<Partial<RepositoryHealth>, "files"> {
  files?: Partial<RepositoryHealthFiles>;
}

const DEFAULT_CODE_OF_CONDUCT = {
  key: "contributor_covenant",
  name: "Contributor Covenant",
} as const;

const DEFAULT_LICENSE_API_URL = "https://api.github.com/licenses/mit";
const DEFAULT_LICENSE_NODE_ID = "MDc6TGljZW5zZW1pdA==";

const COMMUNITY_HEALTH_PATHS = {
  codeOfConduct: "CODE_OF_CONDUCT.md",
  license: "LICENSE",
  contributing: "CONTRIBUTING.md",
  readme: "README.md",
  issueTemplate: ".github/ISSUE_TEMPLATE.md",
  pullRequestTemplate: ".github/PULL_REQUEST_TEMPLATE.md",
} as const;

export function buildGitHubRepositoryBlobUrl(
  path: string,
  fullName: string = DEFAULT_REPOSITORY.fullName,
): string {
  return `https://github.com/${fullName}/blob/${DEFAULT_REPOSITORY.defaultBranch}/${path}`;
}

export function createGitHubCommunityHealthFileFixture(
  path: string,
  fullName: string = DEFAULT_REPOSITORY.fullName,
): GitHubCommunityHealthFileFixture {
  return {
    url: `https://api.github.com/repos/${fullName}/contents/${path}`,
    html_url: buildGitHubRepositoryBlobUrl(path, fullName),
  };
}

export function createGitHubRepositoryCommunityProfileFixture(
  overrides: GitHubRepositoryCommunityProfileOverrides = {},
): GitHubRepositoryCommunityProfileFixture {
  const { files, ...rest } = overrides;

  return {
    health_percentage: 100,
    description: DEFAULT_REPOSITORY.description,
    documentation: DEFAULT_REPOSITORY.homepage,
    files: {
      code_of_conduct: {
        key: DEFAULT_CODE_OF_CONDUCT.key,
        name: DEFAULT_CODE_OF_CONDUCT.name,
        url: `https://api.github.com/repos/${DEFAULT_REPOSITORY.fullName}/community/code_of_conduct`,
        html_url: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.codeOfConduct),
      },
      code_of_conduct_file: createGitHubCommunityHealthFileFixture(
        COMMUNITY_HEALTH_PATHS.codeOfConduct,
      ),
      license: {
        key: DEFAULT_REPOSITORY.license.key,
        name: DEFAULT_REPOSITORY.license.name,
        spdx_id: DEFAULT_REPOSITORY.license.spdxId,
        url: DEFAULT_LICENSE_API_URL,
        node_id: DEFAULT_LICENSE_NODE_ID,
        html_url: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.license),
      },
      contributing: createGitHubCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.contributing),
      readme: createGitHubCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.readme),
      issue_template: createGitHubCommunityHealthFileFixture(COMMUNITY_HEALTH_PATHS.issueTemplate),
      pull_request_template: createGitHubCommunityHealthFileFixture(
        COMMUNITY_HEALTH_PATHS.pullRequestTemplate,
      ),
      ...files,
    },
    updated_at: DEFAULT_REPOSITORY.updatedAt,
    ...rest,
  };
}

export function createRepositoryHealthFixture(
  overrides: RepositoryHealthOverrides = {},
): RepositoryHealth {
  const { files, ...rest } = overrides;

  return {
    healthPercentage: 100,
    description: DEFAULT_REPOSITORY.description,
    documentation: DEFAULT_REPOSITORY.homepage,
    updatedAt: DEFAULT_REPOSITORY.updatedAt,
    files: {
      readme: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.readme),
      contributing: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.contributing),
      issueTemplate: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.issueTemplate),
      pullRequestTemplate: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.pullRequestTemplate),
      codeOfConduct: {
        name: DEFAULT_CODE_OF_CONDUCT.name,
        url: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.codeOfConduct),
      },
      license: {
        name: DEFAULT_REPOSITORY.license.name,
        spdxId: DEFAULT_REPOSITORY.license.spdxId,
        url: buildGitHubRepositoryBlobUrl(COMMUNITY_HEALTH_PATHS.license),
      },
      ...files,
    },
    ...rest,
  };
}
