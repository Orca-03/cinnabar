
## Directory Structure
Refer to this hierarchy to locate files directly without traversing directories:

```text
.
├── .pytest_cache/       # Pytest cache directory
├── .vscode/             # Editor workspace settings
├── cinnabar.egg-info/   # Python package distribution metadata
├── engine/              # Python processing core (BookNLP & GLiNER integrations)
│   ├── __pycache__/     # Compiled Python files
│   ├── .venv/           # Python virtual environment
│   ├── database/        # Database files and storage models
│   ├── documentation/   # Engine-specific docs
│   ├── tests/           # Integration & module test suites
│   │   ├── __pycache__/
│   │   ├── test_booknlp/
│   │   ├── test_gliner/
│   │   └── test_staging_pipeline.py
│   ├── __init__.py
│   └── parse_booknlp.py # BookNLP parser module
├── node_modules/        # Frontend dependencies
├── public/              # Static web assets
├── src/                 # React frontend source files
├── src-tauri/           # Tauri backend Rust core & configuration
├── test_output/         # Test output artifacts
├── .gitignore
├── Agents.md            # Agent operating guidelines
├── Considerations.md    # Architecture and design notes
├── index.html           # Vite entry HTML
├── package-lock.json
├── package.json         # Node.js project manifest
├── pyproject.toml       # Python package configuration
├── test_input.txt       # Sample input text for testing
├── TODO.md              # Project task tracking
├── tsconfig.json        # TypeScript main config
├── tsconfig.node.json   # TypeScript Node config
├── vite.config.ts       # Vite bundler configuration
├── LICENSE
└── README.md            # Execution and setup instructions
```
---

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
