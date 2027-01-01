import { LoaderCircle } from "lucide-react";

interface SubmitButtonProps {
  isSubmitting?: boolean;
}

export function SubmitButton({ isSubmitting = false }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={isSubmitting}
      aria-label="Submit"
      aria-busy={isSubmitting}
      className="flex items-center justify-center self-center rounded-full bg-accent px-4 py-2 font-medium text-elevated transition-colors ease-out enabled:cursor-pointer enabled:hover:bg-accent-hover disabled:bg-accent-disabled disabled:text-muted"
    >
      {isSubmitting ? (
        <LoaderCircle aria-hidden="true" size={24} className="animate-spin" />
      ) : (
        "Submit"
      )}
    </button>
  );
}
