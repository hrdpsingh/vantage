import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";
import { ArrowUpRight } from "lucide-react";

import { joinClassNames } from "../utilities/classNames";
import CircularProgress from "./CircularProgress";

type ButtonVariant = "filled" | "outlined" | "text";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  ButtonStyleProps & {
    loading?: boolean;
  };
type ExternalLinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & ButtonStyleProps;

const BASE_CLASSES =
  "relative inline-flex items-center justify-center rounded-md3-full font-medium tracking-[0.01em] not-disabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  filled:
    "bg-primary text-on-primary transition-[background-color,box-shadow,opacity] duration-150 not-disabled:hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_92%,var(--md-sys-color-on-primary))] not-disabled:hover:shadow-elevation-1 not-disabled:active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_88%,var(--md-sys-color-on-primary))]",
  outlined:
    "border border-outline text-primary transition-[background-color,opacity] duration-150 not-disabled:hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_8%,transparent)] not-disabled:active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_12%,transparent)]",
  text: "text-primary transition-[background-color,opacity] duration-150 not-disabled:hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_8%,transparent)] not-disabled:active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_12%,transparent)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 gap-1 px-3 text-xs leading-4",
  md: "h-10 gap-2 px-5 text-sm leading-5",
  lg: "h-12 gap-2 px-6 text-sm leading-5",
};

function getButtonClassName(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return joinClassNames(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

export function Button({
  variant = "filled",
  size = "md",
  type = "button",
  loading = false,
  disabled = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={getButtonClassName(
        variant,
        size,
        joinClassNames(
          loading ? "disabled:cursor-wait" : "disabled:cursor-not-allowed disabled:opacity-40",
          className,
        ),
      )}
    >
      <span
        className={joinClassNames(
          "inline-flex items-center justify-center transition-opacity duration-150",
          size === "sm" ? "gap-1" : "gap-2",
          loading && "opacity-0",
        )}
      >
        {children}
      </span>
      {loading && (
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <CircularProgress size={size === "lg" ? "md" : "sm"} />
        </span>
      )}
    </button>
  );
}

export function ExternalLinkButton({
  variant = "filled",
  size = "md",
  className,
  children,
  ...props
}: ExternalLinkButtonProps) {
  return (
    <a
      target="_blank"
      rel="noreferrer"
      {...props}
      className={getButtonClassName(variant, size, className)}
    >
      {children}
      <ArrowUpRight
        aria-hidden="true"
        className={joinClassNames("shrink-0", size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")}
      />
    </a>
  );
}
