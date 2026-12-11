import type { ReactNode } from "react";

export interface CenteredPageProps {
  children: ReactNode;
}

export default function CenteredPage({ children }: CenteredPageProps) {
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      {children}
    </main>
  );
}
