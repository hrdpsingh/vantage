import { BrowserRouter, Route, Routes } from "react-router";
import DashboardPage from "./pages/DashboardPage";
import HomePage from "./pages/HomePage";

const HOME_PATH = "/";
const DASHBOARD_PATH = "/dashboard/:owner/:repository";

/**
 * Root application component configuring client-side routes between the
 * repository search home page and the repository dashboard view.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={HOME_PATH} element={<HomePage />} />
        <Route path={DASHBOARD_PATH} element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}
