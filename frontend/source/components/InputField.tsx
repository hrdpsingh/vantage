import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

interface InputFieldProps extends ComponentProps<"input"> {
  label: string;
  icon: LucideIcon;
}

export function InputField({ label, icon: Icon, ...props }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      {label}
      <span className="relative">
        <Icon
          aria-hidden="true"
          size={16}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <input
          {...props}
          className="w-full rounded-md border border-border bg-elevated py-2 pr-3 pl-9 text-base text-primary transition-colors ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-accent"
        />
      </span>
    </label>
  );
}
