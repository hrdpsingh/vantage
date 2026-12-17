import type { HTMLAttributes } from "react";

import { joinClassNames } from "../utilities/classNames";

export default function Card({ className, children, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <section
      {...props}
      className={joinClassNames(
        "rounded-md3-xl border border-outline-variant bg-surface-container-low shadow-elevation-1",
        className,
      )}
    >
      {children}
    </section>
  );
}
