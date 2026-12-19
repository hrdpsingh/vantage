import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createRepositoryLanguages,
  type RepositoryLanguages,
  repositoryLanguagesFixture,
} from "../fixtures/repositoryLanguages";
import { findDashboardSections, findTitledSection, openDashboard } from "../helpers/dashboard";
import {
  expectDisjointElements,
  expectElementBefore,
  expectElementsInOrder,
  expectVisibleText,
} from "../helpers/dom";
import { expectDonutChart, getDonutChart } from "../helpers/donutChart";
import scenarios from "../scenarios.json" with { type: "json" };

function formatPercentagePattern(percentage: number): RegExp {
  const pattern = Number.isInteger(percentage)
    ? `${percentage}(?:\\.0)?`
    : String(percentage).replace(".", "\\.");

  return new RegExp(`\\b${pattern}\\s*%`);
}

function expectLanguagesDisplayed(
  section: HTMLElement,
  languages: RepositoryLanguages["languages"],
) {
  const elements = languages.map(({ name, percentage }) => {
    const nameElement = expectVisibleText(section, new RegExp(`\\b${name}\\b`));
    expectVisibleText(section, formatPercentagePattern(percentage));
    return nameElement;
  });

  expectElementsInOrder(elements);
}

describe(scenarios["7"], () => {
  it("displays repository languages with a donut chart after submitting a valid owner and repository", async () => {
    const languages = repositoryLanguagesFixture;

    await openDashboard({ languages });

    const otherSections = await findDashboardSections([/overview/i, /health/i, /contributors/i]);
    const languagesSection = await findTitledSection(/languages/i);

    expectDisjointElements(languagesSection, otherSections);
    expectElementBefore(otherSections[0]!, languagesSection);

    await expectDonutChart(languagesSection, languages.languages.length);
    expectLanguagesDisplayed(languagesSection, languages.languages);
  });

  it("displays a single-language repository with a donut chart", async () => {
    const languages = createRepositoryLanguages({
      totalBytes: 4200,
      languages: [{ name: "Rust", bytes: 4200, percentage: 100 }],
    });

    await openDashboard({ languages });

    const languagesSection = await findTitledSection(/languages/i);

    await expectDonutChart(languagesSection, 1);
    expectLanguagesDisplayed(languagesSection, languages.languages);
  });

  it("displays an empty state without a donut chart when the repository has no languages", async () => {
    await openDashboard({
      languages: createRepositoryLanguages({ totalBytes: 0, languages: [] }),
    });

    const languagesSection = await findTitledSection(/languages/i);

    expect(within(languagesSection).getByText(/no languages?/i)).toBeVisible();
    expect(getDonutChart(languagesSection)).toBeNull();
  });
});
