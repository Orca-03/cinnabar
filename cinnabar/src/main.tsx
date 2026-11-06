import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { ActiveProjectProvider } from "./context/activeProjectContext";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ActiveProjectProvider>
      <App />
    </ActiveProjectProvider>
  </React.StrictMode>,
);
