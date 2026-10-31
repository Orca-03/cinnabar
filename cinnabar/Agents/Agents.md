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
4. **Testing & Evaluation**

    - Avoid evaluation that runs "npm run build" 
    - Notify user if iteration is completed
    - User personally tests app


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
    - Do not hard code color
5. **Do not waste time double checking if dependencies exist assume they do**

    - Do not waste time reading node-modules
    -