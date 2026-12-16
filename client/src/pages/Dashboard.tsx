export default function Dashboard() {
  return (
    <div className="min-h-dvh bg-surface text-on-surface">
      <header className="sticky top-0 z-10 border-b border-outline-variant bg-surface-container-low/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <div
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-md3-md bg-primary-container text-on-primary-container"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-5"
            >
              <path d="M3 17l6-6 4 4 8-8" />
              <path d="M14 7h7v7" />
            </svg>
          </div>
          <h1 className="text-[1.375rem] leading-7 font-normal tracking-normal text-on-surface">
            Dashboard
          </h1>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="min-h-[calc(100dvh-8rem)] rounded-md3-xl border border-outline-variant bg-surface-container-low p-6 shadow-elevation-1 sm:p-8" />
      </main>
    </div>
  );
}
