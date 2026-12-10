/** Props for the {@link MetricCard} component. */
export interface MetricCardProps {
  /** Descriptive label for the displayed metric. */
  label: string;
  /** Formatted metric value to display. */
  value: string | number;
}

/**
 * Displays a single summary metric inside a Material Design 3 surface card.
 *
 * @param props - Metric label and formatted value.
 * @returns Styled metric card element.
 */
export default function MetricCard({ label, value }: MetricCardProps) {
  return (
    <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
      <p className="text-sm text-on-surface-variant">{label}</p>
      <p className="mt-2 text-2xl font-medium text-on-surface">{value}</p>
    </article>
  );
}
