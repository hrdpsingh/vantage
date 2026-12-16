type BrandMarkSize = "sm" | "md";

interface BrandMarkProps {
  size?: BrandMarkSize;
}

const containerSizeClasses: Record<BrandMarkSize, string> = {
  sm: "size-9 rounded-md3-md",
  md: "size-12 rounded-md3-lg",
};

const iconSizeClasses: Record<BrandMarkSize, string> = {
  sm: "size-5",
  md: "size-6",
};

export default function BrandMark({ size = "md" }: BrandMarkProps) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center bg-primary-container text-on-primary-container ${containerSizeClasses[size]}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={iconSizeClasses[size]}
      >
        <path d="M3 17l6-6 4 4 8-8" />
        <path d="M14 7h7v7" />
      </svg>
    </div>
  );
}
