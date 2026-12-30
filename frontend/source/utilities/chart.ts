export const axisStyle = {
  stroke: "var(--chart-grid)",
  tick: { fill: "var(--chart-text)", fontSize: 12 },
  tickLine: false,
};

export const tooltipStyle = {
  contentStyle: {
    backgroundColor: "var(--chart-surface)",
    border: "1px solid var(--chart-grid)",
    borderRadius: 4,
  },
  itemStyle: { color: "inherit" },
};
