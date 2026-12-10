import { BrowserRouter, Route, Routes } from "react-router";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import { DASHBOARD_ROUTE_PATTERN, HOME_ROUTE } from "./utils/routes";

/**
 * Root application component configuring client-side routes between the
 * repository search home page and the repository dashboard view.
 *
 * @returns Router tree mapping application paths to page components.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={HOME_ROUTE} element={<Home />} />
        <Route path={DASHBOARD_ROUTE_PATTERN} element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}
