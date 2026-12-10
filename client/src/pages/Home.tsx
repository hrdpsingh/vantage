import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";

const DASHBOARD_ROUTE_PREFIX = "/dashboard";
const USERNAME_INPUT_ID = "repository-username";
const REPOSITORY_INPUT_ID = "repository-name";
const VALIDATION_ERROR_MESSAGE = "Please enter both a username and repository.";

/**
 * Builds the dashboard route path using encoded path segments so owner and
 * repository names navigate reliably.
 */
function buildDashboardPath(owner: string, repository: string): string {
  return `${DASHBOARD_ROUTE_PREFIX}/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`;
}

/**
 * Landing page that collects a GitHub username and repository name before
 * navigating to the repository dashboard view.
 */
export default function HomePage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [repository, setRepository] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedUsername = username.trim();
    const trimmedRepository = repository.trim();

    if (!trimmedUsername || !trimmedRepository) {
      setValidationError(VALIDATION_ERROR_MESSAGE);
      return;
    }

    setValidationError(null);
    void navigate(buildDashboardPath(trimmedUsername, trimmedRepository));
  }

  return (
    <main className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
      <section className="w-full max-w-md rounded-3xl bg-surface-container-low p-8 shadow-sm border border-outline-variant">
        <header className="mb-6">
          <h1 className="text-3xl font-medium tracking-tight text-on-surface">
            Vantage
          </h1>
          <p className="mt-2 text-sm text-on-surface-variant">
            Inspect repository health, activity, and metadata in one view.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
          noValidate
        >
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={USERNAME_INPUT_ID}
              className="text-sm font-medium text-on-surface-variant"
            >
              Username
            </label>
            <input
              id={USERNAME_INPUT_ID}
              name="username"
              type="text"
              value={username}
              onChange={(event) => {
                setUsername(event.target.value);
              }}
              placeholder="e.g. octocat"
              className="rounded-xl border border-outline bg-surface px-4 py-3 text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={REPOSITORY_INPUT_ID}
              className="text-sm font-medium text-on-surface-variant"
            >
              Repository
            </label>
            <input
              id={REPOSITORY_INPUT_ID}
              name="repository"
              type="text"
              value={repository}
              onChange={(event) => {
                setRepository(event.target.value);
              }}
              placeholder="e.g. Hello-World"
              className="rounded-xl border border-outline bg-surface px-4 py-3 text-on-surface placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </div>

          {validationError && (
            <p role="alert" className="text-sm text-error">
              {validationError}
            </p>
          )}

          <button
            type="submit"
            className="mt-2 rounded-full bg-primary px-6 py-3 text-sm font-medium text-on-primary transition-opacity hover:opacity-90 cursor-pointer"
          >
            View Dashboard
          </button>
        </form>
      </section>
    </main>
  );
}
