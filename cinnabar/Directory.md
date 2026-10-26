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