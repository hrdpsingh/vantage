import { useState, type SubmitEvent } from "react";
import { ArrowRight, BookMarked, User } from "lucide-react";
import { useNavigate } from "react-router";

import { Button } from "../components/Button";
import Card from "../components/Card";
import TextField from "../components/TextField";
import { validateRepository } from "../utilities/repositoryApi";
import { buildDashboardPath } from "../utilities/routes";

export default function Home() {
  const [owner, setOwner] = useState("");
  const [repository, setRepository] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const trimmedOwner = owner.trim();
    const trimmedRepository = repository.trim();

    if (!trimmedOwner || !trimmedRepository) {
      return;
    }

    setIsSubmitting(true);

    try {
      const isValid = await validateRepository(trimmedOwner, trimmedRepository);

      if (isValid) {
        await navigate(buildDashboardPath(trimmedOwner, trimmedRepository));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface px-4 py-12 text-on-surface">
      <Card className="w-full max-w-md p-8 sm:p-10">
        <form
          className="flex flex-col gap-5"
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        >
          <TextField
            id="owner"
            label="Owner"
            placeholder="e.g. facebook"
            icon={<User className="h-5 w-5" />}
            value={owner}
            onChange={setOwner}
          />

          <TextField
            id="repository"
            label="Repository"
            placeholder="e.g. react"
            icon={<BookMarked className="h-5 w-5" />}
            value={repository}
            onChange={setRepository}
          />

          <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full">
            Submit
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
          </Button>
        </form>
      </Card>
    </main>
  );
}
