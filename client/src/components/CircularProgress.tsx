import { joinClassNames } from "../utilities/classNames";

type CircularProgressSize = "sm" | "md";

interface CircularProgressProps {
  size?: CircularProgressSize;
}

const SIZE_CLASSES: Record<CircularProgressSize, string> = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
};

export default function CircularProgress({ size = "md" }: CircularProgressProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={joinClassNames("md3-circular-progress shrink-0", SIZE_CLASSES[size])}
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        className="opacity-25"
      />
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="md3-circular-progress-indicator"
      />
    </svg>
  );
}
