import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";

const INPUT_CLASSES =
  "w-full rounded-md border border-border bg-elevated py-2 pr-3 text-base text-primary transition-colors ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-accent";

interface InputFieldProps extends ComponentProps<"input"> {
  label: string;
  icon: LucideIcon;
  prefixIcon?: LucideIcon;
}

export function InputField({
  label,
  icon: Icon,
  prefixIcon: PrefixIcon,
  ...props
}: InputFieldProps) {
  return (
    <label className="flex flex-col gap-1 text-sm text-muted">
      <span className="flex items-center gap-1.5">
        <Icon aria-hidden="true" size={16} />
        {label}
      </span>
      {PrefixIcon ? (
        <span className="relative">
          <PrefixIcon
            aria-hidden="true"
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <input {...props} className={`${INPUT_CLASSES} pl-9`} />
        </span>
      ) : (
        <input {...props} className={`${INPUT_CLASSES} pl-3`} />
      )}
    </label>
  );
}
