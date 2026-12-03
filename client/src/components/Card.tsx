import type { ReactNode } from "react";

export function Card({
  children,
  elevated,
  className,
}: {
  children: ReactNode;
  elevated: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {elevated ? (
        <div className="rounded-lg bg-gray-900 border border-gray-800 p-4 w-full space-y-4">
          {children}
        </div>
      ) : (
        <div className="rounded-lg bg-gray-950 border border-gray-800 p-4 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}
