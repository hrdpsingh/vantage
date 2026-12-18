import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import Card from "./Card";

interface DashboardCardProps {
  label: string;
  title: string;
  Icon: LucideIcon;
  headerAction?: ReactNode;
  headerContent?: ReactNode;
  children: ReactNode;
}

export default function DashboardCard({
  label,
  title,
  Icon,
  headerAction,
  headerContent,
  children,
}: DashboardCardProps) {
  return (
    <Card aria-label={label} className="flex flex-col p-6 sm:p-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <h2 className="flex items-center gap-2 text-xl leading-7 font-semibold tracking-[-0.01em] text-on-surface">
            <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-primary" />
            {title}
          </h2>
          {headerAction}
        </div>
        {headerContent}
      </header>
      {children}
    </Card>
  );
}
