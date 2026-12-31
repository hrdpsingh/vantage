import { ArrowRight, type LucideIcon } from "lucide-react";
import { type ReactNode, type SubmitEvent, useId } from "react";

interface AuthenticationFormProps {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

// Keeps credentials out of the URL until the API supports authentication.
function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
  event.preventDefault();
}

export function AuthenticationForm({
  title,
  icon: Icon,
  children,
}: AuthenticationFormProps) {
  const titleId = useId();

  return (
    <form
      aria-labelledby={titleId}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <h1
        id={titleId}
        className="flex items-center gap-2 font-serif text-lg font-semibold"
      >
        <Icon aria-hidden="true" size={20} className="text-accent" />
        {title}
      </h1>
      {children}
      <button
        type="submit"
        className="flex items-center justify-center gap-2 rounded-full bg-accent px-4 py-2 font-medium text-elevated transition-colors ease-out hover:bg-accent-hover"
      >
        Submit
        <ArrowRight aria-hidden="true" size={20} />
      </button>
    </form>
  );
}
