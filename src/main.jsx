import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

// Mount to tms-root for CSS scoping isolation in micro-frontend
createRoot(document.getElementById("tms-root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
