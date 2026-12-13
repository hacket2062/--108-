import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
const previewPath = window.location.pathname.replace(/\/$/, "");
const localPreview =
  import.meta.env.MODE === "unit-preview" &&
  ["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname);

if (localPreview && (previewPath === "/unit-preview" || previewPath === "/compare-preview")) {
  void import("./unit/NumeralPreview").then(({ default: NumeralPreview }) => {
    root.render(<NumeralPreview comparison={previewPath === "/compare-preview"} />);
  });
} else if (localPreview && previewPath === "/unit-lab") {
  void import("./unit/SubjectLab").then(({ default: SubjectLab }) => {
    root.render(<SubjectLab />);
  });
} else {
  root.render(<App />);
}
