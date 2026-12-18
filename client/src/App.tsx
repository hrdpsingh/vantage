import { Route, Routes } from "react-router";

import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import { ROUTES } from "./utilities/routes";

export default function App() {
  return (
    <div className="flex min-h-dvh flex-col bg-surface text-on-surface">
      <Header />
      <Routes>
        <Route path={ROUTES.home} element={<Home />} />
        <Route path={ROUTES.dashboard} element={<Dashboard />} />
      </Routes>
    </div>
  );
}
