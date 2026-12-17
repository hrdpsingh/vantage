import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";

import { Button } from "../components/Button";
import Card from "../components/Card";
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

          <Button type="submit" size="lg" className="mt-2 w-full">
            Submit
          </Button>
        </form>
      </Card>
    </main>
  );
}
