import { act, type BoundFunctions, type queries } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

// Steps through the chart with the keyboard and returns the tooltip text of
// each data point.
export async function readChart(
  section: BoundFunctions<typeof queries>,
  pointCount: number,
): Promise<(string | null)[]> {
  const user = userEvent.setup();
  const chart = section.getByRole("application");
  const points: (string | null)[] = [];

  act(() => {
    chart.focus();
  });

  while (points.length < pointCount) {
    points.push((await section.findByRole("status")).textContent);
    await user.keyboard("{ArrowRight}");
  }

  return points;
}
