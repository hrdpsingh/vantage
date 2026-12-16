import { Route, Routes } from "react-router";

import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import { ROUTES } from "./utilities/routes";

export default function App() {
  return (
    <Routes>
      <Route path={ROUTES.home} element={<Home />} />
      <Route path={ROUTES.dashboard} element={<Dashboard />} />
    </Routes>
  );
}
