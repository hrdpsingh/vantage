import { Header } from "./components/Header";
import { usePathname } from "./hooks/use-pathname";
import { Dashboard } from "./pages/Dashboard";
import { Home } from "./pages/Home";
import { parseRepositoryPath } from "./utilities/repository-path";

export function App() {
  const pathname = usePathname();
  const repositoryPath = parseRepositoryPath(pathname);

  return (
    <>
      <Header />
      {pathname === "/" && <Home />}
      {repositoryPath && <Dashboard {...repositoryPath} />}
    </>
  );
}
