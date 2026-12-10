import { useState, type SyntheticEvent } from "react";
import { useNavigate } from "react-router";
import TextField from "../components/TextField";
import { buildDashboardPath } from "../utils/routes";

const USERNAME_FIELD = {
  id: "repository-username",
  name: "username",
  label: "Username",
  placeholder: "e.g. octocat",
} as const;

const REPOSITORY_FIELD = {
  id: "repository-name",
  name: "repository",
  label: "Repository",
  placeholder: "e.g. Hello-World",
} as const;

const VALIDATION_ERROR_MESSAGE = "Please enter both a username and repository.";

/**
 * Landing page that collects a GitHub username and repository name before
 * navigating to the repository dashboard view.
 *
 * @returns Repository search form page.
 */
export default function Home() {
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
          <TextField
            {...USERNAME_FIELD}
            value={username}
            onChange={setUsername}
          />
          <TextField
            {...REPOSITORY_FIELD}
            value={repository}
            onChange={setRepository}
          />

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
