import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { components } from "../../src/types/api";
import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { server } from "../helpers/msw";
import { renderApp } from "../helpers/renderApp";

type RepositoryOverview = components["schemas"]["RepositoryOverview"];

async function submitRepository(owner: string, repository: string) {
  const user = userEvent.setup();
  const result = renderApp(["/"]);

  await user.type(screen.getByRole("textbox", { name: /owner/i }), owner);
  await user.type(screen.getByRole("textbox", { name: /repository/i }), repository);
  await user.click(screen.getByRole("button", { name: /submit/i }));

  await waitFor(() => {
    expect(result.getPathname()).toBe(`/dashboard/${owner}/${repository}`);
  });

  return result;
}

describe("Dashboard page", () => {
  it("displays the repository overview after submitting a valid owner and repository on the home page", async () => {
    const overview = {
      ...repositoryOverviewFixture,
      description: "My first repository on GitHub!",
      language: "TypeScript",
      license: "MIT",
      stars: 42,
      forks: 10,
      watchers: 7,
      openIssues: 2,
      createdAt: "2011-01-26T12:00:00Z",
      updatedAt: "2025-06-15T12:00:00Z",
      pushedAt: "2026-03-10T12:00:00Z",
    } satisfies RepositoryOverview;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(overview);
      }),
    );

    await submitRepository("octocat", "hello-world");

    expect(await screen.findByRole("heading", { name: overview.fullName })).toBeVisible();

    const ownerAvatar = screen.getByRole("img", { name: /octocat/i });
    expect(ownerAvatar).toBeVisible();
    expect(ownerAvatar).toHaveAttribute("src", overview.ownerAvatarUrl);

    expect(screen.getByText(overview.description)).toBeVisible();

    const repositoryLink = screen.getByRole("link", { name: /github/i });
    expect(repositoryLink).toBeVisible();
    expect(repositoryLink).toHaveAttribute("href", overview.url);

    expect(screen.getByText(overview.language)).toBeVisible();
    expect(screen.getByText(overview.license)).toBeVisible();
    expect(screen.getByText(overview.defaultBranch)).toBeVisible();
    expect(screen.getByText("demo")).toBeVisible();

    expect(screen.getByText(/stars/i)).toBeVisible();
    expect(screen.getByText("42")).toBeVisible();
    expect(screen.getByText(/forks/i)).toBeVisible();
    expect(screen.getByText("10")).toBeVisible();
    expect(screen.getByText(/watchers/i)).toBeVisible();
    expect(screen.getByText("7")).toBeVisible();
    expect(screen.getByText(/open issues/i)).toBeVisible();
    expect(screen.getByText("2")).toBeVisible();

    expect(screen.getByText(/created/i)).toBeVisible();
    expect(screen.getByText(/2011/)).toBeVisible();
    expect(screen.getByText(/updated/i)).toBeVisible();
    expect(screen.getByText(/2025/)).toBeVisible();
    expect(screen.getByText(/pushed/i)).toBeVisible();
    expect(screen.getByText(/2026/)).toBeVisible();

    expect(screen.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/^archived$/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/^fork$/i)).not.toBeInTheDocument();
  });

  it("displays homepage, archived status, fork status, and all topics when present", async () => {
    const overview = {
      ...repositoryOverviewFixture,
      homepage: "https://octocat.github.io/hello-world",
      topics: ["demo", "dashboard"],
      isArchived: true,
      isFork: true,
    } satisfies RepositoryOverview;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(overview);
      }),
    );

    await submitRepository("octocat", "hello-world");

    expect(await screen.findByRole("heading", { name: overview.fullName })).toBeVisible();

    const homepageLink = screen.getByRole("link", { name: /homepage/i });
    expect(homepageLink).toBeVisible();
    expect(homepageLink).toHaveAttribute("href", overview.homepage);

    expect(screen.getByText(/^archived$/i)).toBeVisible();
    expect(screen.getByText(/^fork$/i)).toBeVisible();
    expect(screen.getByText("demo")).toBeVisible();
    expect(screen.getByText("dashboard")).toBeVisible();
  });

  it("displays the repository overview cleanly when optional fields are null or empty", async () => {
    const overview = {
      ...repositoryOverviewFixture,
      description: null,
      homepage: null,
      language: null,
      license: null,
      topics: [],
    } satisfies RepositoryOverview;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(overview);
      }),
    );

    await submitRepository("octocat", "hello-world");

    expect(await screen.findByRole("heading", { name: overview.fullName })).toBeVisible();
    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute("href", overview.url);
    expect(screen.getByText(overview.defaultBranch)).toBeVisible();
    expect(screen.queryByRole("link", { name: /homepage/i })).not.toBeInTheDocument();
  });
});
