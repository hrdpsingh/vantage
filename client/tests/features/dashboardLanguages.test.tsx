import { within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createRepositoryLanguages,
  repositoryLanguagesFixture,
} from "../fixtures/repositoryLanguages";
import { findDashboardSection, findTitledSection, openDashboard } from "../helpers/dashboard";
import {
  expectDisjointElements,
  expectElementBefore,
  expectElementsInOrder,
  expectVisibleText,
} from "../helpers/dom";
import { expectDonutChart, getDonutChart } from "../helpers/donutChart";

function formatPercentagePattern(percentage: number): RegExp {
  const pattern = Number.isInteger(percentage)
    ? `${percentage}(?:\\.0)?`
    : String(percentage).replace(".", "\\.");

  return new RegExp(`\\b${pattern}\\s*%`);
}

describe("Dashboard page - repository languages", () => {
  it("displays repository languages with a donut chart after submitting a valid owner and repository", async () => {
    const languages = repositoryLanguagesFixture;

    await openDashboard({ languages });

    const overviewSection = await findDashboardSection(/overview/i);
    const healthSection = await findDashboardSection(/health/i);
    const contributorsSection = await findDashboardSection(/contributors/i);
    const languagesSection = await findTitledSection(/languages/i);

    expectDisjointElements(languagesSection, [overviewSection, healthSection, contributorsSection]);
    expectElementBefore(overviewSection, languagesSection);

    await expectDonutChart(languagesSection, languages.languages.length);

    const languageElements = languages.languages.map((language) => {
      const nameElement = expectVisibleText(languagesSection, new RegExp(`\\b${language.name}\\b`));
      expectVisibleText(languagesSection, formatPercentagePattern(language.percentage));

      return nameElement;
    });

    expectElementsInOrder(languageElements);
  });

  it("displays a single-language repository with a donut chart", async () => {
    const languages = createRepositoryLanguages({
      totalBytes: 4200,
      languages: [
        {
          name: "Rust",
          bytes: 4200,
          percentage: 100,
        },
      ],
    });

    await openDashboard({ languages });

    const languagesSection = await findTitledSection(/languages/i);

    await expectDonutChart(languagesSection, 1);
    expectVisibleText(languagesSection, /\bRust\b/);
    expectVisibleText(languagesSection, formatPercentagePattern(100));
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
