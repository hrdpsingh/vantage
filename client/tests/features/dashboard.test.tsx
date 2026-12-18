import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import type { components } from "../../src/types/api";
import { repositoryHealthFixture } from "../fixtures/repositoryHealth";
import { repositoryOverviewFixture } from "../fixtures/repositoryOverview";
import { server } from "../helpers/msw";
import { renderApp } from "../helpers/renderApp";

type RepositoryOverview = components["schemas"]["RepositoryOverview"];
type RepositoryHealth = components["schemas"]["RepositoryHealth"];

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

function getHealthCheckItem(healthSection: HTMLElement, label: RegExp): HTMLElement {
  const items = within(healthSection).getAllByRole("listitem");
  const match = items.find((item) => label.test(item.textContent ?? ""));

  expect(match).toBeDefined();

  return match!;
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

  it("displays repository health checks below the overview after submitting a valid owner and repository", async () => {
    const overview = repositoryOverviewFixture;
    const health = {
      ...repositoryHealthFixture,
      healthPercentage: 100,
      updatedAt: "2025-11-15T12:00:00Z",
      files: {
        ...repositoryHealthFixture.files,
        license: {
          name: "Apache License 2.0",
          spdxId: "Apache-2.0",
          url: "https://github.com/octocat/hello-world/blob/main/LICENSE",
        },
      },
    } satisfies RepositoryHealth;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(overview);
      }),
      http.get("*/octocat/hello-world/health", () => {
        return HttpResponse.json(health);
      }),
    );

    await submitRepository("octocat", "hello-world");

    const overviewHeading = await screen.findByRole("heading", { name: overview.fullName });
    const healthSection = await screen.findByRole("region", { name: /health/i });

    expect(overviewHeading).toBeVisible();
    expect(healthSection).toBeVisible();
    expect(within(healthSection).getByRole("heading", { name: /health/i })).toBeVisible();

    expect(
      overviewHeading.compareDocumentPosition(healthSection) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByText(/pushed/i).compareDocumentPosition(healthSection) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();

    expect(within(healthSection).getByText(/100%/)).toBeVisible();
    expect(within(healthSection).getByText(/updated/i)).toBeVisible();
    expect(within(healthSection).getByText(/2025/)).toBeVisible();

    const descriptionItem = getHealthCheckItem(healthSection, /description/i);
    expect(within(descriptionItem).getByText(/\bpresent\b/i)).toBeVisible();

    const documentationItem = getHealthCheckItem(healthSection, /documentation/i);
    expect(within(documentationItem).getByText(/\bpresent\b/i)).toBeVisible();
    const documentationLink = within(documentationItem).getByRole("link");
    expect(documentationLink).toBeVisible();
    expect(documentationLink).toHaveAttribute("href", health.documentation);

    const readmeItem = getHealthCheckItem(healthSection, /readme/i);
    expect(within(readmeItem).getByText(/\bpresent\b/i)).toBeVisible();
    const readmeLink = within(readmeItem).getByRole("link");
    expect(readmeLink).toBeVisible();
    expect(readmeLink).toHaveAttribute("href", health.files.readme);

    const contributingItem = getHealthCheckItem(healthSection, /contributing/i);
    expect(within(contributingItem).getByText(/\bpresent\b/i)).toBeVisible();
    const contributingLink = within(contributingItem).getByRole("link");
    expect(contributingLink).toBeVisible();
    expect(contributingLink).toHaveAttribute("href", health.files.contributing);

    const issueTemplateItem = getHealthCheckItem(healthSection, /issue template/i);
    expect(within(issueTemplateItem).getByText(/\bpresent\b/i)).toBeVisible();
    const issueTemplateLink = within(issueTemplateItem).getByRole("link");
    expect(issueTemplateLink).toBeVisible();
    expect(issueTemplateLink).toHaveAttribute("href", health.files.issueTemplate);

    const pullRequestTemplateItem = getHealthCheckItem(healthSection, /pull request template/i);
    expect(within(pullRequestTemplateItem).getByText(/\bpresent\b/i)).toBeVisible();
    const pullRequestTemplateLink = within(pullRequestTemplateItem).getByRole("link");
    expect(pullRequestTemplateLink).toBeVisible();
    expect(pullRequestTemplateLink).toHaveAttribute("href", health.files.pullRequestTemplate);

    const codeOfConductItem = getHealthCheckItem(healthSection, /code of conduct/i);
    expect(within(codeOfConductItem).getByText(/\bpresent\b/i)).toBeVisible();
    expect(within(codeOfConductItem).getByText("Contributor Covenant")).toBeVisible();
    const codeOfConductLink = within(codeOfConductItem).getByRole("link");
    expect(codeOfConductLink).toBeVisible();
    expect(codeOfConductLink).toHaveAttribute("href", health.files.codeOfConduct?.url);

    const licenseItem = getHealthCheckItem(healthSection, /license/i);
    expect(within(licenseItem).getByText(/\bpresent\b/i)).toBeVisible();
    expect(within(licenseItem).getByText(/Apache License 2\.0/)).toBeVisible();
    expect(within(licenseItem).getByText(/Apache-2\.0/)).toBeVisible();
    const licenseLink = within(licenseItem).getByRole("link");
    expect(licenseLink).toBeVisible();
    expect(licenseLink).toHaveAttribute("href", health.files.license.url);
  });

  it("indicates missing health checks and omits links when optional health fields are null", async () => {
    const health = {
      healthPercentage: 25,
      description: null,
      documentation: null,
      updatedAt: null,
      files: {
        readme: repositoryHealthFixture.files.readme,
        contributing: null,
        issueTemplate: null,
        pullRequestTemplate: null,
        codeOfConduct: null,
        license: null,
      },
    } satisfies RepositoryHealth;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(repositoryOverviewFixture);
      }),
      http.get("*/octocat/hello-world/health", () => {
        return HttpResponse.json(health);
      }),
    );

    await submitRepository("octocat", "hello-world");

    const healthSection = await screen.findByRole("region", { name: /health/i });

    expect(within(healthSection).getByText(/25%/)).toBeVisible();
    expect(within(healthSection).queryByText(/updated/i)).not.toBeInTheDocument();

    const readmeItem = getHealthCheckItem(healthSection, /readme/i);
    expect(within(readmeItem).getByText(/\bpresent\b/i)).toBeVisible();
    expect(within(readmeItem).getByRole("link")).toHaveAttribute("href", health.files.readme);

    for (const label of [
      /description/i,
      /documentation/i,
      /contributing/i,
      /issue template/i,
      /pull request template/i,
      /code of conduct/i,
      /license/i,
    ]) {
      const item = getHealthCheckItem(healthSection, label);
      expect(within(item).getByText(/\bmissing\b/i)).toBeVisible();
      expect(within(item).queryByRole("link")).not.toBeInTheDocument();
    }
  });

  it("displays code of conduct and license names without links when their optional details are null", async () => {
    const health = {
      ...repositoryHealthFixture,
      healthPercentage: 75,
      files: {
        ...repositoryHealthFixture.files,
        codeOfConduct: {
          name: "Other",
          url: null,
        },
        license: {
          name: "Custom License",
          spdxId: null,
          url: null,
        },
      },
    } satisfies RepositoryHealth;

    server.use(
      http.get("*/octocat/hello-world/overview", () => {
        return HttpResponse.json(repositoryOverviewFixture);
      }),
      http.get("*/octocat/hello-world/health", () => {
        return HttpResponse.json(health);
      }),
    );

    await submitRepository("octocat", "hello-world");

    const healthSection = await screen.findByRole("region", { name: /health/i });

    const codeOfConductItem = getHealthCheckItem(healthSection, /code of conduct/i);
    expect(within(codeOfConductItem).getByText(/\bpresent\b/i)).toBeVisible();
    expect(within(codeOfConductItem).getByText("Other")).toBeVisible();
    expect(within(codeOfConductItem).queryByRole("link")).not.toBeInTheDocument();

    const licenseItem = getHealthCheckItem(healthSection, /license/i);
    expect(within(licenseItem).getByText(/\bpresent\b/i)).toBeVisible();
    expect(within(licenseItem).getByText("Custom License")).toBeVisible();
    expect(within(licenseItem).queryByRole("link")).not.toBeInTheDocument();
  });
});
