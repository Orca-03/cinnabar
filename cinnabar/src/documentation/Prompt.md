Complete UI implementation refer to @cinnabar\src\documentation\StoryIndexWorkSpace Prototype.png

Follow precreated files, read its content, use it as a guide, but no need to strictly follow it. complete what's done. 

Use flex-layout library to create the side panels.

Also use Considerations.png as a guide and complete features it might have listed there

No need to complete complex logic or implement features of cinnabar. Focus only in UI. 

Feel free to change and suggests functions for import context menu, but no complex feature and file handling for now.

refer to 'cinnabar/Agents.md' (see below for file content)  for rules and use 'cinnabar/Directory.md' (see below for file content)  to see file hierarchy

Except for App.css boundary for manipulating code is within 'cinnabar/src' (see below for file content)

<file_content path="cinnabar/Agents.md">

## Core Execution Rules
1. **Direct File Editing Over Terminal:** 
   - ALWAYS use native file editing/reading capabilities to view, search, or modify code.
   - DO NOT use terminal commands like `cat`, `echo`, `sed`, `awk`, `Get-Content`, or file redirection to inspect or modify files.

2. **Terminal Usage & Annotations:**
   - Before executing ANY terminal command, provide a concise 1-line explanation of what the command does and why it is necessary.
   - Format terminal execution requests cleanly so purpose is instantly clear during approval checks.

3. **Environment Assumptions:**
   - The virtual environment, runtime, and project dependencies are ALREADY set up and configured.
   - DO NOT run diagnostic environment verification commands (e.g., checking package versions or environment existence).
   - Execute project build/run commands directly as specified in `README.md`.

---

## Code Design & Function Architecture Rules

1. **Atomicity & Single Responsibility:**
   - Write small, isolated, single-purpose functions. Each function must perform exactly one logical operation.
   - Decouple pipeline steps (e.g., separating file reading, GLiNER entity extraction, BookNLP parsing, data merging, and JSON serialization).

2. **Minimal & Necessary Parameters:**
   - Pass only parameters that are strictly required for the function's execution.
   - Avoid passing unused configuration objects, speculative flags, or bloated context states.

3. **Honest Returns (No Fluff or Over-Engineering):**
   - Functions must return ONLY the requested data payload or minimal success status.
   - DO NOT append unrequested metadata, wrapper objects, console logging bloat, or predictive side-effects to return values.
   - Keep data interfaces explicit and predictable across the Python engine and TypeScript frontend.

4. **Follow App.css variables for colors**
   - Every stylization regarding colors should follow variables set up in App.css
   - Do not hard code color values 

</file_content>

<file_content path="cinnabar/Directory.md">
# File Hierarchy

cinnabar/                       # project root (workspace)
├── Agents.md                   # agent guidelines
├── Considerations.md           # design notes
├── TODO.md                     # outstanding work items
├── Directory.md                # ← this file (auto-generated)
├── index.html                  # static entry HTML
├── package.json                # Node/Vite deps & scripts ("dev", "build", "preview", "tauri")
├── package-lock.json
├── pyproject.toml             # setuptools build backend + pytest config
├── test_input.txt             # sample input for extraction pipeline
├── tsconfig.json               # TS config
├── tsconfig.node.json
└── vite.config.ts             # Vite config (incl. @vitejs/plugin-react)

├── engine/                     # Python core: parsing + extraction
│   ├── __init__.py
│   ├── extraction.py          # core extraction entrypoint
│   ├── parse_booknlp.py       # book.nlp parser wrapper
│   ├── database/              # SQLite persistence layer
│   │   ├── cinnabar.db
│   │   ├── init_db.py         # DB bootstrap
│   │   ├── schema.north_star.sql
│   │   └── staging_db_store.py # staging table writes
│   ├── documentation/          # sample .nlp outputs & db schema docs
│   └── tests/                 # pytest suite
│       ├── test_extraction.py
│       ├── test_parser.py      [+ tests/__pycache__]
│       ├── test_staging_pipeline.py
│       ├── test_gliner.py / test_gliner_traits.py
│       ├── test_files/         # fixture inputs/expected outputs
│       └── test_booknlp/       # parser + output fixtures (.book, .entities, .quotes, .tokens, .supersense)
│           ├── test_booknlp.py / test_booknlp_parser.py
│           └── test_output_booknlp/sample_test.*

├── src/                        # React + TypeScript frontend
│   ├── App.tsx / App.css
│   ├── main.tsx / vite-env.d.ts
│   └── assets/
│
├── src-tauri/                  # Tauri Rust desktop shell
│   ├── Cargo.toml / build.rs / tauri.conf.json
│   ├── capabilities/ / icons/
│   └── src/{main.rs, lib.rs}
│
└── public/                     # static assets
    ├── tauri.svg / vite.svg
</file_content>

<file_content path="cinnabar/src">
├── App.css
├── App.tsx
├── assets/
├── components/
├── documentation/
├── main.tsx
├── pages/
└── vite-env.d.ts

<file_content path="cinnabar/src/App.css">
@import "tailwindcss";

/* Do not change set up */
/* Change values only */

:root {
    --bg: hsl(251, 30%, 11%);
    --bg-dark:   hsl(253, 70%, 5%);
    --bg-light:   hsl(253, 70%, 15%);
    --text: hsl(258, 27%, 82%);
    --text-muted: hsl(258, 27%, 60%);
    --text-more-muted: hsl(258, 27%, 30%);
    --primary: hsl(197, 100%, 66%);
    --secondary: hsl(225, 82%, 36%);
    --gradient: linear-gradient(0deg, var(--bg), var(--bg-light)); 
    --highlight: hsl(0%,0%,100%);
    --error-color: hsl(332, 74%, 61%);
    --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    --font-header: Impact, Haettenschweiler, "Arial Narrow Bold", sans-serif;
    --max-width: 64rem;

}

.light {
    --bg: hsl(251, 30%, 89%);
    --bg-dark: hsl(252, 71%, 93%);
    --bg-light: hsl(253, 70%, 95%);
    --text: hsl(258, 27%, 12%);
    --text-muted: hsl(258, 27%, 20%);
    --text-more-muted: hsl(258, 27%, 40%);
    --primary: hsl(275, 69%, 14%);
    --secondary: hsl(332, 74%, 39%);
    --gradient: linear-gradient(0deg, var(--bg), var(--bg-light));
    --highlight: hsl(0, 0%, 0%);
    --error-color: hsl(332, 74%, 39%);
}


</file_content>

<file_content path="cinnabar/src/App.tsx">
import { useState } from "react";
import reactLogo from "./assets/react.svg";
import { invoke } from "@tauri-apps/api/core";
import "./App.css";

function App() {
  const [greetMsg, setGreetMsg] = useState("");
  const [name, setName] = useState("");

  async function greet() {
    // Learn more about Tauri commands at https://tauri.app/develop/calling-rust/
    setGreetMsg(await invoke("greet", { name }));
  }

  return (
    <main className="container">
      <h1>Welcome to Tauri + React</h1>

      <div className="row">
        <a href="https://vite.dev" target="_blank">
          <img src="/vite.svg" className="logo vite" alt="Vite logo" />
        </a>
        <a href="https://tauri.app" target="_blank">
          <img src="/tauri.svg" className="logo tauri" alt="Tauri logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <p>Click on the Tauri, Vite, and React logos to learn more.</p>

      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          greet();
        }}
      >
        <input
          id="greet-input"
          onChange={(e) => setName(e.currentTarget.value)}
          placeholder="Enter a name..."
        />
        <button type="submit">Greet</button>
      </form>
      <p>{greetMsg}</p>
    </main>
  );
}

export default App;

</file_content>

<file_content path="cinnabar/src/main.tsx">
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

</file_content>

<file_content path="cinnabar/src/vite-env.d.ts">
/// <reference types="vite/client" />

</file_content>
</file_content>