import {
  ArrowRight,
  AtSign,
  BookMarked,
  CircleAlert,
  LoaderCircle,
  Slash,
  User,
} from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { getRepositoryDashboard } from "../services/repository";
import { navigate } from "../utilities/navigation";

const LABEL_CLASSES = "flex flex-col gap-1 text-sm text-muted";
const INPUT_CLASSES =
  "w-full rounded-md border border-border bg-elevated py-2 pr-3 pl-9 text-base text-primary transition-colors ease-out hover:border-muted focus-visible:outline-2 focus-visible:outline-accent";
const INPUT_ICON_CLASSES =
  "pointer-events-none absolute top-1/2 left-3 -translate-y-1/2";

export function Home() {
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const owner = (data.get("owner") as string).trim();
    const repository = (data.get("repository") as string).trim();

    setError(null);
    setIsSubmitting(true);

    try {
      await getRepositoryDashboard(owner, repository);
      navigate(
        `/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`,
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="px-6 py-8">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-md flex-col gap-4"
      >
        <label className={LABEL_CLASSES}>
          <span className="flex items-center gap-1.5">
            <User aria-hidden="true" size={16} />
            Owner
          </span>
          <span className="relative">
            <AtSign
              aria-hidden="true"
              size={16}
              className={INPUT_ICON_CLASSES}
            />
            <input
              type="text"
              name="owner"
              required
              className={INPUT_CLASSES}
            />
          </span>
        </label>
        <label className={LABEL_CLASSES}>
          <span className="flex items-center gap-1.5">
            <BookMarked aria-hidden="true" size={16} />
            Repository
          </span>
          <span className="relative">
            <Slash
              aria-hidden="true"
              size={16}
              className={INPUT_ICON_CLASSES}
            />
            <input
              type="text"
              name="repository"
              required
              className={INPUT_CLASSES}
            />
          </span>
        </label>
        {error && (
          <p role="alert" className="flex items-center gap-2">
            <CircleAlert
              aria-hidden="true"
              size={20}
              className="shrink-0 text-red"
            />
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 font-medium text-elevated transition-colors ease-out enabled:hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted"
        >
          Submit
          <ArrowRight aria-hidden="true" size={20} />
        </button>
        {isSubmitting && (
          <div role="status" aria-label="Loading" className="self-center">
            <LoaderCircle
              aria-hidden="true"
              className="animate-spin text-accent"
            />
          </div>
        )}
      </form>
    </main>
  );
}
