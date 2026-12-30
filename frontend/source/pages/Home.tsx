import { LoaderCircle } from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { getRepositoryDashboard } from "../services/repository";
import { navigate } from "../utilities/navigation";

const LABEL_CLASSES =
  "flex flex-col gap-1 text-sm font-medium text-neutral-700 dark:text-neutral-300";
const INPUT_CLASSES =
  "rounded border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 focus:outline-2 focus:outline-blue-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";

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
          Owner
          <input type="text" name="owner" required className={INPUT_CLASSES} />
        </label>
        <label className={LABEL_CLASSES}>
          Repository
          <input
            type="text"
            name="repository"
            required
            className={INPUT_CLASSES}
          />
        </label>
        {error && (
          <p role="alert" className="text-neutral-900 dark:text-neutral-100">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          Submit
        </button>
        {isSubmitting && (
          <div role="status" aria-label="Loading" className="self-center">
            <LoaderCircle
              aria-hidden="true"
              className="animate-spin text-blue-700 dark:text-blue-400"
            />
          </div>
        )}
      </form>
    </main>
  );
}
