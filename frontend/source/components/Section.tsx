import type { LucideIcon } from "lucide-react";
import { type ReactNode, useId } from "react";

interface SectionProps {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export function Section({ title, icon: Icon, children }: SectionProps) {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      className="flex flex-col gap-4 rounded-md border border-border bg-surface p-6"
    >
      <h2
        id={titleId}
        className="flex items-center gap-2 font-serif text-lg font-semibold"
      >
        <Icon aria-hidden="true" size={20} className="text-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}
