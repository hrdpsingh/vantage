import type { ReactNode } from "react";

interface ChartTooltipProps<T> {
  active?: boolean;
  payload?: readonly {
    payload?: T;
  }[];
  renderContent: (item: T) => ReactNode;
}

export default function ChartTooltip<T>({ active, payload, renderContent }: ChartTooltipProps<T>) {
  const item = payload?.[0]?.payload;

  if (!active || !item) {
    return null;
  }

  return (
    <div className="rounded-md3-sm border border-outline-variant bg-surface-container-highest px-3 py-2 text-xs leading-4 shadow-elevation-2">
      {renderContent(item)}
    </div>
  );
}
