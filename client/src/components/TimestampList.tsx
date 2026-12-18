import type { LucideIcon } from "lucide-react";

import { formatDate } from "../utilities/formatDate";

export interface TimestampEntry {
  label: string;
  value: string;
  Icon: LucideIcon;
}

interface TimestampListProps {
  items: TimestampEntry[];
}

export default function TimestampList({ items }: TimestampListProps) {
  return (
    <dl className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-outline-variant/80 pt-4 text-xs leading-4">
      {items.map(({ label, value, Icon }) => (
        <div key={label} className="flex items-center gap-1.5">
          <dt className="flex items-center gap-1.5 font-medium text-on-surface-variant">
            <Icon aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
            {label}
          </dt>
          <dd className="font-medium text-on-surface tabular-nums">
            <time dateTime={value}>{formatDate(value)}</time>
          </dd>
        </div>
      ))}
    </dl>
  );
}
