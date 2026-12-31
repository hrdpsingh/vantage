import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

interface InputFieldProps extends ComponentProps<"input"> {
  label: string;
  icon: LucideIcon;
}

export function InputField({ label, icon: Icon, ...props }: InputFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      <span className="flex items-center gap-1.5">
        <Icon aria-hidden="true" size={16} />
        {label}
      </span>
      <input
        {...props}
        className="w-full rounded-md border border-border bg-elevated px-3 py-2 text-base text-primary transition-colors ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-accent"
      />
    </label>
  );
}
