import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import { MATH_PREVIEWS, MATH_PREVIEW_ORDER } from "./unit/mathPreviewCatalog";
import "./index.css";

const root = createRoot(document.getElementById("root")!);
const previewPath = window.location.pathname.replace(/\/$/, "");
const localPreview =
  import.meta.env.MODE === "unit-preview" &&
  ["127.0.0.1", "localhost", "[::1]"].includes(window.location.hostname);

const mathMode = localPreview
  ? MATH_PREVIEW_ORDER.find(mode => MATH_PREVIEWS[mode].path === previewPath)
  : undefined;

if (mathMode) {
  void import("./unit/NumeralPreview").then(({ default: NumeralPreview }) => {
    root.render(<NumeralPreview mode={mathMode} />);
  });
} else if (localPreview && previewPath === "/unit-lab") {
  void import("./unit/SubjectLab").then(({ default: SubjectLab }) => {
    root.render(<SubjectLab />);
  });
} else if (localPreview && previewPath === "/fraction-expedition") {
  void import("./expedition/FractionExpedition").then(({ default: FractionExpedition }) => {
    root.render(<FractionExpedition />);
  });
} else {
  root.render(<App unitLabHref={localPreview ? "/unit-lab" : undefined} />);
}
