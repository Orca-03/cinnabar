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
    
## Frontend (React) Structure Rules

These apply to new code. Older code is refactored only when it is being edited anyway.

1. **Components render.**
   - A component contains markup, calls to hooks, and one-line event wiring.
   - No fetching, no `useEffect`, and no handler with more than one step. Those go in a hook.
   - Exception: a simple local state that only changes the component's own appearance (open or closed, hovered) may stay inline.

2. **Hooks hold behavior.**
   - State, effects and handlers live in hooks named `use` plus what they do.
   - One effect per reason to run. Never combine effects that have different triggers.
   - A hook returns only what its caller needs.
   - Layer them: a data hook loads, a controller hook adds behavior, and the component renders.

3. **Pure functions calculate.** Formatting and calculations take values and return values, with no React and no I/O.

4. **Command wrappers talk to Rust.** Only `*Commands.ts` files call `invoke`. Nothing else does.

5. **Types and constants have no logic.**
   - One concept per file.
   - Constants go at the top of the file, right after the imports.
   - Static data used by one component stays as a constant in its file.
   - Shared or placeholder data goes in its own file.

6. **Extract a component only when** it is reused, has its own state or logic, or makes its parent hard to read. Otherwise write it inline.

7. **Where files go: folders say scope, file names say the concept.**
   - Never name a file `utils`, `helpers` or `types` inside a page.
   - A folder named `shared` is allowed only when every file in it is named for its concept and used by more than one page.
   - A hook used by one component sits next to it. A hook used by one page sits next to the page file, and moves into a `hooks/` folder once the page has three or more. A hook used by several pages goes in `src/shared/`.

8. **Naming.**
   - Booleans start with `is` or `has` (`isLoading`, `hasLoaded`).
   - Event props start with `on` (`onReload`). The functions behind them are a verb plus a noun (`reloadProjects`).
   - Use one verb for one action across all layers. Do not call the same action `refresh` in one place and `reload` in another.
   - Never name two different things so that they differ by one letter (tab and tabs, loading and loaded).
