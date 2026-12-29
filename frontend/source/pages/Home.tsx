const LABEL_CLASSES =
  "flex flex-col gap-1 text-sm font-medium text-neutral-700 dark:text-neutral-300";
const INPUT_CLASSES =
  "rounded border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 focus:outline-2 focus:outline-blue-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100";

export function Home() {
  return (
    <main className="px-6 py-8">
      <form className="mx-auto flex max-w-md flex-col gap-4">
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
        <button
          type="submit"
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
        >
          View repository
        </button>
      </form>
    </main>
  );
}
