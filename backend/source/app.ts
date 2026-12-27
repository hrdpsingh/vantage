import { Octokit, RequestError } from "octokit";
import { ROUTES } from "../../shared/routes";
import type {
  ErrorResponse,
  RepositoryHealth,
  RepositoryOverview,
} from "../../shared/types";

// Without this, a rate-limited request waits for the limit to reset.
const octokit = new Octokit({ throttle: { enabled: false } });

function handleError(error: unknown): Response {
  if (error instanceof RequestError && error.status === 404) {
    return Response.json(
      { error: "Repository not found" } satisfies ErrorResponse,
      { status: 404 },
    );
  }

  throw error;
}

export default {
  routes: {
    [ROUTES.overview]: async (request) => {
      const { owner, repository } = request.params;

      try {
        const { data } = await octokit.rest.repos.get({
          owner,
          repo: repository,
        });

        return Response.json({
          owner: data.owner.login,
          repository: data.name,
          description: data.description,
          stars: data.stargazers_count,
          forks: data.forks_count,
          openIssues: data.open_issues_count,
        } satisfies RepositoryOverview);
      } catch (error) {
        return handleError(error);
      }
    },
    [ROUTES.health]: async (request) => {
      const { owner, repository } = request.params;

      try {
        const { data } = await octokit.rest.repos.getCommunityProfileMetrics({
          owner,
          repo: repository,
        });

        return Response.json({
          healthPercentage: data.health_percentage,
          hasReadme: Boolean(data.files.readme),
          hasLicense: Boolean(data.files.license),
        } satisfies RepositoryHealth);
      } catch (error) {
        return handleError(error);
      }
    },
  },
  fetch: () =>
    Response.json({ error: "Not found" } satisfies ErrorResponse, {
      status: 404,
    }),
} satisfies Bun.Serve.Options<undefined, (typeof ROUTES)[keyof typeof ROUTES]>;
