import { createRoot } from "react-dom/client";
import { App } from "./App";
import { restoreTheme } from "./utilities/theme";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing root element");
}

restoreTheme();
createRoot(root).render(<App />);
