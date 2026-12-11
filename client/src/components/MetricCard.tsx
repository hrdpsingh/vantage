export interface MetricCardProps {
  label: string;
  value: string | number;
}

export default function MetricCard({ label, value }: MetricCardProps) {
  return (
    <article className="rounded-2xl bg-surface-container-low p-5 border border-outline-variant">
      <p className="text-sm text-on-surface-variant">{label}</p>
      <p className="mt-2 text-2xl font-medium text-on-surface">{value}</p>
    </article>
  );
}
