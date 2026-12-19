import type { ReactNode } from "react";

import { joinClassNames } from "../utilities/classNames";

export type BadgeTone = "secondary" | "tertiary" | "success" | "error" | "neutral";

interface BadgeProps {
  tone: BadgeTone;
  children: ReactNode;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  secondary: "bg-secondary-container text-on-secondary-container",
  tertiary: "bg-tertiary-container text-on-tertiary-container",
  success: "bg-success-container text-on-success-container",
  error: "bg-error-container text-on-error-container",
  neutral: "bg-surface-container-highest text-on-surface-variant",
};

export default function Badge({ tone, children }: BadgeProps) {
  return (
    <span
      className={joinClassNames(
        "inline-flex items-center gap-1 rounded-md3-full px-2.5 py-0.5 text-xs leading-4 font-medium tracking-[0.02em]",
        TONE_CLASSES[tone],
      )}
    >
      {children}
    </span>
  );
}
