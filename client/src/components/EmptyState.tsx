import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  Icon: LucideIcon;
  message: string;
}

export default function EmptyState({ Icon, message }: EmptyStateProps) {
  return (
    <div className="mt-6 flex flex-1 flex-col items-center justify-center gap-2.5 rounded-md3-md border border-outline-variant/60 bg-surface-container px-6 py-10 text-center">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-md3-full bg-surface-container-highest text-on-surface-variant"
      >
        <Icon className="h-5 w-5" />
      </span>
      <p className="text-sm leading-5 text-on-surface-variant">{message}</p>
    </div>
  );
}
