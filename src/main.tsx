import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
const showUnitPreview =
  import.meta.env.MODE === "unit-preview" &&
  window.location.pathname.replace(/\/$/, "") === "/unit-preview" &&
  ["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname);

if (showUnitPreview) {
  void import("./unit/NumeralPreview").then(({ default: NumeralPreview }) => {
    root.render(<NumeralPreview />);
  });
} else {
  root.render(<App />);
}
