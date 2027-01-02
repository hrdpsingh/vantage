import googleLogo from "../assets/google.svg";

export function Authentication() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 py-8">
      <h1 className="font-serif text-lg font-semibold">Sign in to continue</h1>
      <a
        href="/api/authentication/google"
        className="flex items-center gap-2 rounded-full bg-accent px-4 py-2 font-medium text-elevated transition-colors ease-out hover:bg-accent-hover"
      >
        <img
          src={googleLogo}
          alt="Google"
          className="size-7 rounded-full bg-white p-1"
        />
        Continue with Google
      </a>
    </main>
  );
}
