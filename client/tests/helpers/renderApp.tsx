import { render } from "@testing-library/react";
import { useEffect } from "react";
import { MemoryRouter, useLocation } from "react-router";

import App from "../../src/App";

interface LocationTrackerProps {
  onChange: (pathname: string) => void;
}

function LocationTracker({ onChange }: LocationTrackerProps) {
  const location = useLocation();

  useEffect(() => {
    onChange(location.pathname);
  }, [location.pathname, onChange]);

  return null;
}

export function renderApp(initialEntries: string[] = ["/"]) {
  let pathname = initialEntries[0] ?? "/";

  const result = render(
    <MemoryRouter initialEntries={initialEntries}>
      <LocationTracker
        onChange={(nextPathname) => {
          pathname = nextPathname;
        }}
      />
      <App />
    </MemoryRouter>,
  );

  return {
    ...result,
    getPathname: () => pathname,
  };
}
