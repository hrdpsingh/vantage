import { BrowserRouter, Route, Routes } from "react-router";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import { DASHBOARD_ROUTE_PATTERN, HOME_ROUTE } from "./utils/routes";

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-surface text-on-surface">
        <Header />
        <Routes>
          <Route path={HOME_ROUTE} element={<Home />} />
          <Route path={DASHBOARD_ROUTE_PATTERN} element={<Dashboard />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
