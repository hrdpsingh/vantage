import { AtSign, BookMarked, CircleAlert, Slash, User } from "lucide-react";
import { type SubmitEvent, useState } from "react";
import { InputField } from "../components/InputField";
import { SubmitButton } from "../components/SubmitButton";
import { getRepositoryDashboard } from "../services/repository";
import { getErrorMessage } from "../utilities/error";
import { navigate } from "../utilities/navigation";
import { formatRepositoryPath } from "../utilities/repository-path";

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
      navigate(formatRepositoryPath(owner, repository));
    } catch (error) {
      setError(getErrorMessage(error));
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
        <InputField
          label="Owner"
          icon={User}
          prefixIcon={AtSign}
          type="text"
          name="owner"
          required
        />
        <InputField
          label="Repository"
          icon={BookMarked}
          prefixIcon={Slash}
          type="text"
          name="repository"
          required
        />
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
        <SubmitButton isSubmitting={isSubmitting} />
      </form>
    </main>
  );
}
