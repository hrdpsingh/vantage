import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import BrandMark from "../components/BrandMark";
import TextField from "../components/TextField";
import { validateRepository } from "../utilities/repositoryApi";
import { buildDashboardPath } from "../utilities/routes";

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

    const isValid = await validateRepository(trimmedOwner, trimmedRepository);

    if (isValid) {
      await navigate(buildDashboardPath(trimmedOwner, trimmedRepository));
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface bg-[radial-gradient(ellipse_at_top,color-mix(in_srgb,var(--md-sys-color-primary-container)_45%,transparent),transparent_60%)] px-4 py-12 text-on-surface">
      <section className="w-full max-w-md rounded-md3-xl border border-outline-variant bg-surface-container-low p-8 shadow-elevation-1 sm:p-10">
        <header className="flex flex-col items-start">
          <BrandMark />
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
          <TextField
            id="owner"
            label="Owner"
            placeholder="e.g. facebook"
            value={owner}
            onChange={setOwner}
          />

          <TextField
            id="repository"
            label="Repository"
            placeholder="e.g. react"
            value={repository}
            onChange={setRepository}
          />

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
