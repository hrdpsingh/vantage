import { Header } from "./components/Header";
import { usePathname } from "./hooks/use-pathname";
import { Home } from "./pages/Home";

export function App() {
  const pathname = usePathname();

  return (
    <>
      <Header />
      {pathname === "/" && <Home />}
    </>
  );
}
