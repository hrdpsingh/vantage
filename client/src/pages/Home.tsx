import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

export default function Home() {
  const [owner, setOwner] = useState("");
  const [repository, setRepository] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedOwner = owner.trim();
    const trimmedRepository = repository.trim();

    if (!trimmedOwner || !trimmedRepository) {
      return;
    }

    const response = await fetch(
      `/${encodeURIComponent(trimmedOwner)}/${encodeURIComponent(trimmedRepository)}/overview`,
    );

    if (response.ok) {
      await navigate(
        `/dashboard/${encodeURIComponent(trimmedOwner)}/${encodeURIComponent(trimmedRepository)}`,
      );
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--md-sys-color-primary-container)_45%,transparent),transparent_60%)] px-4 py-12 text-on-surface">
      <section className="w-full max-w-md rounded-md3-xl border border-outline-variant bg-surface-container-low p-8 shadow-elevation-1 sm:p-10">
        <header className="flex flex-col items-start">
          <div
            aria-hidden="true"
            className="flex size-12 items-center justify-center rounded-md3-lg bg-primary-container text-on-primary-container"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="size-6"
            >
              <path d="M3 17l6-6 4 4 8-8" />
              <path d="M14 7h7v7" />
            </svg>
          </div>
          <h1 className="mt-5 text-[1.75rem] leading-9 font-medium tracking-[-0.01em] text-on-surface">
            Vantage
          </h1>
          <p className="mt-2 text-sm leading-5 tracking-[0.015em] text-on-surface-variant">
            Generate an informative dashboard for any public GitHub repository.
          </p>
        </header>

        <form
          className="mt-8 flex flex-col gap-5"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
          <div className="group flex flex-col gap-1.5">
            <label
              htmlFor="owner"
              className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
            >
              Owner
            </label>
            <input
              id="owner"
              type="text"
              placeholder="e.g. facebook"
              autoComplete="off"
              value={owner}
              onChange={(event) => {
                setOwner(event.target.value);
              }}
              className="h-14 w-full rounded-md3-xs border border-outline bg-surface-container-lowest px-4 text-base leading-6 text-on-surface caret-primary transition-[border-color,outline-color,background-color] duration-150 placeholder:text-on-surface-variant/60 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary"
            />
          </div>

          <div className="group flex flex-col gap-1.5">
            <label
              htmlFor="repository"
              className="text-xs leading-4 font-medium tracking-[0.03em] text-on-surface-variant transition-colors duration-150 group-focus-within:text-primary"
            >
              Repository
            </label>
            <input
              id="repository"
              type="text"
              placeholder="e.g. react"
              autoComplete="off"
              value={repository}
              onChange={(event) => {
                setRepository(event.target.value);
              }}
              className="h-14 w-full rounded-md3-xs border border-outline bg-surface-container-lowest px-4 text-base leading-6 text-on-surface caret-primary transition-[border-color,outline-color,background-color] duration-150 placeholder:text-on-surface-variant/60 hover:border-on-surface focus:border-primary focus:outline-2 focus:-outline-offset-2 focus:outline-primary"
            />
          </div>

          <button
            type="submit"
            className="mt-2 inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-md3-full bg-primary px-6 text-sm leading-5 font-medium tracking-[0.01em] text-on-primary transition-[background-color,box-shadow] duration-150 hover:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_92%,var(--md-sys-color-on-primary))] hover:shadow-elevation-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-[color-mix(in_srgb,var(--md-sys-color-primary)_88%,var(--md-sys-color-on-primary))]"
          >
            Submit
          </button>
        </form>
      </section>
    </main>
  );
}
