import { joinClassNames } from "../utilities/classNames";

type LinearProgressSize = "sm" | "md";

interface LinearProgressProps {
  percentage: number;
  size?: LinearProgressSize;
  className?: string;
}

const SIZE_CLASSES: Record<LinearProgressSize, string> = {
  sm: "h-1.5",
  md: "h-2",
};

export default function LinearProgress({
  percentage,
  size = "md",
  className,
}: LinearProgressProps) {
  const clamped = Math.min(100, Math.max(0, percentage));

  return (
    <div
      aria-hidden="true"
      className={joinClassNames(
        "w-full overflow-hidden rounded-md3-full bg-secondary-container",
        SIZE_CLASSES[size],
        className,
      )}
    >
      <div
        className="h-full rounded-md3-full bg-primary transition-[width] duration-250 motion-reduce:transition-none"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
