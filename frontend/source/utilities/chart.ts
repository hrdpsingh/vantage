export const axisStyle = {
  stroke: "var(--color-border)",
  tick: { fill: "var(--color-muted)", fontSize: 12 },
  tickLine: false,
};

export const tooltipStyle = {
  animationEasing: "ease-out",
  contentStyle: {
    backgroundColor: "var(--color-elevated)",
    border: "1px solid var(--color-border)",
    borderRadius: 6,
  },
  itemStyle: { color: "inherit" },
} as const;
