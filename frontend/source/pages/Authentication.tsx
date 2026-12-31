import { LoginForm } from "../components/LoginForm";
import { RegistrationForm } from "../components/RegistrationForm";
import { useHash } from "../hooks/use-hash";

const LINK_CLASSES =
  "text-accent transition-colors ease-out hover:text-accent-hover";

export function Authentication() {
  const isRegistering = useHash() === "#registration";

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 px-6 py-8">
      {isRegistering ? <RegistrationForm /> : <LoginForm />}
      <nav
        aria-label="Authentication"
        className="flex justify-between gap-4 text-sm"
      >
        {isRegistering ? (
          <a href="#login" className={LINK_CLASSES}>
            Log in
          </a>
        ) : (
          <>
            <a href="#registration" className={LINK_CLASSES}>
              Register
            </a>
            <a href="#forgot-password" className={LINK_CLASSES}>
              Forgot password?
            </a>
          </>
        )}
      </nav>
    </main>
  );
}
