import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

import { joinClassNames } from "../utilities/classNames";

type ButtonVariant = "filled" | "outlined";
type ButtonSize = "md" | "lg";

interface ButtonStyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & ButtonStyleProps;
type ExternalLinkButtonProps = AnchorHTMLAttributes<HTMLAnchorElement> & ButtonStyleProps;

const BASE_CLASSES =
  "inline-flex cursor-pointer items-center justify-center rounded-md3-full text-sm leading-5 font-medium tracking-[0.01em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  filled:
    "bg-primary text-on-primary transition-[background-color,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_92%,var(--md-sys-color-on-primary))] hover:shadow-elevation-1 active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_88%,var(--md-sys-color-on-primary))]",
  outlined:
    "border border-outline text-primary transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_8%,transparent)] active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_12%,transparent)]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "h-10 px-5",
  lg: "h-12 px-6",
};

function getButtonClassName(variant: ButtonVariant, size: ButtonSize, className?: string): string {
  return joinClassNames(BASE_CLASSES, VARIANT_CLASSES[variant], SIZE_CLASSES[size], className);
}

export function Button({
  variant = "filled",
  size = "md",
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} className={getButtonClassName(variant, size, className)}>
      {children}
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
    </a>
  );
}
