  The plan is below. Your real code changed a few things:
- **`file-version-index.json` is seeded with `"files": []`** (a list), but the design keys it by path (an object). E1 reads both shapes, and a one-line change makes new projects seed `{}`.
- **`METADATA_DIRS` still says `runs`.** It becomes `batches`. Existing projects keep their old `runs/` folder, which is harmless.
- **`validate_project_path` is private in `delete_project.rs`.** It moves to `projects/project_path.rs` so both commands share it, and `delete_project` behaves the same.
- **`relativePath` always uses `/`,** whatever the OS, so it matches the keys in the version index and the batch records.
- **Hidden means a name starting with a dot.** I'm not detecting the Windows "hidden" attribute.
- **Case-insensitive matching** is applied everywhere. That's right on Windows and over-cautious on Linux.
- **Nothing is written.** E1 only adds `sha2`. `chrono` arrives with E2.
- **Hashing runs off the async thread** with `spawn_blocking`. I haven't confirmed the exact API name, so the agent verifies it at compile time.

---

# Plan: Step E1, Rust command `plan_import`

## Goal
Add a Rust command that examines dropped files and folders and reports what an import would do with each, **without writing anything**. Also make a few small fixes to existing Rust code that later steps rely on. Follow `Agents.md`: small single-purpose functions, only the parameters needed, and a one-line explanation before any terminal command.

## Prerequisite (done by the user)
`sha2` is in `src-tauri/Cargo.toml` (`cargo add sha2` in `src-tauri`). If it isn't, stop and tell the user. Don't pick a version.

## Out of scope
- Any frontend file, and any write to a project folder (those arrive in E2 and E3).
- `chrono` and `trash` usage, and the dialog plugin.
- Removing `tauri-plugin-fs` from `Cargo.toml` or `lib.rs`.
- Changing what `list_projects`, `find_project` or `delete_project` do.

## Step 0: Read first
Read `commands/mod.rs`, `commands/projects/mod.rs`, `add_project.rs`, `delete_project.rs` and `lib.rs`. Use the real names below, and don't copy `projects_root`.

## Step 1: Small fixes to existing code

**`commands/projects/mod.rs`**
- Change `METADATA_DIRS` to `["versions", "extractions", "batches", "entries"]`.
- Add `pub mod project_path;` beside the other `pub mod` lines.

**`commands/projects/add_project.rs`**
- In `write_seed_files`, change the `file-version-index.json` seed from `"files": []` to `"files": {}`. Change nothing else in the file.

## Step 2: Move the project path check
Create `commands/projects/project_path.rs`, and move these three functions into it exactly as they are in `delete_project.rs`: `is_link`, `has_settings_file` and `validate_project_path`. Make only `validate_project_path` `pub`. In `delete_project.rs`, delete the three functions and the imports they alone used (`std::fs` if nothing else uses it), and add `use super::project_path::validate_project_path;`. The command's behavior must not change.

## Step 3: Create `commands/story_index/`

### `mod.rs`
```rust
pub mod plan_import;

mod classify;
mod hashing;
mod planned_file;
mod version_store;
mod walk;

/// File types that can be imported. Compared without regard to letter case.
const SUPPORTED_EXTENSIONS: [&str; 4] = ["txt", "md", "epub", "pdf"];
```

### `hashing.rs`
```rust
use sha2::{Digest, Sha256};
use std::fs::File;
use std::io;
use std::path::Path;

/// The SHA-256 fingerprint of a file's bytes, as lowercase hex text.
pub fn hash_file(path: &Path) -> Result<String, String> {
    let mut file = File::open(path).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    io::copy(&mut file, &mut hasher).map_err(|e| e.to_string())?;
    Ok(format!("{:x}", hasher.finalize()))
}
```
If `format!("{:x}", ...)` does not compile with the installed `sha2` version, build the hex text from the digest bytes in this same function.

### `planned_file.rs`
```rust
use serde::Serialize;
use std::fs;
use std::path::Path;
use std::time::UNIX_EPOCH;

/// Size and modified time of a file, shown to the user when two files conflict.
#[derive(Serialize, Clone, Default)]
#[serde(rename_all = "camelCase")]
pub struct FileStats {
    pub size_bytes: u64,
    pub modified_ms: Option<u64>,
}

/// What an import would do with one file.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub enum PlannedKind {
    New,
    AlreadyInProject,
    Conflict,
    Unsupported,
}

/// One dropped file and what an import would do with it. `relative_path` is the path inside the project's files folder, always with `/` separators.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct PlannedFile {
    pub source_path: String,
    pub relative_path: String,
    pub kind: PlannedKind,
    pub reason: Option<String>,
    pub incoming: FileStats,
    pub existing: Option<FileStats>,
}

/// Size and modified time of a file. Zero and none if they cannot be read.
pub fn stats_of(path: &Path) -> FileStats {
    let Ok(meta) = fs::metadata(path) else {
        return FileStats::default();
    };
    let modified_ms = meta
        .modified()
        .ok()
        .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
        .map(|duration| duration.as_millis() as u64);
    FileStats { size_bytes: meta.len(), modified_ms }
}
```

### `walk.rs`
```rust
use std::fs;
use std::path::{Path, PathBuf};

/// One file found in a dropped file or folder.
pub struct CollectedFile {
    pub source_path: PathBuf,
    pub relative_path: String,
}

fn is_hidden(name: &str) -> bool {
    name.starts_with('.')
}

fn is_link(path: &Path) -> bool {
    fs::symlink_metadata(path)
        .map(|meta| meta.file_type().is_symlink())
        .unwrap_or(false)
}

/// Adds every file under a folder, skipping hidden entries and links. Entries are sorted by name, so the order is the same every time.
fn walk_folder(folder: &Path, relative_prefix: &str, out: &mut Vec<CollectedFile>) -> Result<(), String> {
    let mut entries = fs::read_dir(folder)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    entries.sort_by_key(|entry| entry.file_name());
    for entry in entries {
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = entry.path();
        if is_hidden(&name) || is_link(&path) {
            continue;
        }
        let relative = format!("{relative_prefix}/{name}");
        if path.is_dir() {
            walk_folder(&path, &relative, out)?;
        } else if path.is_file() {
            out.push(CollectedFile { source_path: path, relative_path: relative });
        }
    }
    Ok(())
}

/// The files in one dropped file or folder. A dropped folder keeps its own name at the start of each relative path, and a dropped file's relative path is its name.
/// A hidden or linked path gives nothing. A path that does not exist is an error.
pub fn collect_files(dropped: &Path) -> Result<Vec<CollectedFile>, String> {
    let name = dropped
        .file_name()
        .ok_or_else(|| "Dropped path has no name".to_string())?
        .to_string_lossy()
        .into_owned();
    if is_hidden(&name) || is_link(dropped) {
        return Ok(Vec::new());
    }
    let mut files = Vec::new();
    if dropped.is_dir() {
        walk_folder(dropped, &name, &mut files)?;
    } else if dropped.is_file() {
        files.push(CollectedFile { source_path: dropped.to_path_buf(), relative_path: name });
    } else {
        return Err(format!("Not found: {}", dropped.display()));
    }
    Ok(files)
}
```

### `version_store.rs`
```rust
use serde_json::Value;
use std::collections::HashMap;
use std::fs;
use std::path::Path;

/// Every content hash recorded for any file in the project, with the path of the file it belongs to.
/// A missing or unreadable index counts as empty. An old index whose `files` is a list (the earlier seed) counts as empty too.
pub fn read_known_hashes(project: &Path) -> HashMap<String, String> {
    let mut known = HashMap::new();
    let path = project.join(".cinnabar").join("file-version-index.json");
    let Ok(text) = fs::read_to_string(path) else {
        return known;
    };
    let Ok(index) = serde_json::from_str::<Value>(&text) else {
        return known;
    };
    let Some(files) = index.get("files").and_then(Value::as_object) else {
        return known;
    };
    for (file_path, entry) in files {
        let versions = entry.get("versions").and_then(Value::as_array);
        for version in versions.into_iter().flatten() {
            if let Some(hash) = version.get("hash").and_then(Value::as_str) {
                known.entry(hash.to_string()).or_insert_with(|| file_path.clone());
            }
        }
    }
    known
}
```

### `classify.rs`
```rust
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};

use super::hashing::hash_file;
use super::planned_file::{stats_of, FileStats, PlannedFile, PlannedKind};
use super::walk::CollectedFile;
use super::SUPPORTED_EXTENSIONS;

/// What has been seen so far while planning one drop.
pub struct PlanContext {
    canonical_project: PathBuf,
    files_root: PathBuf,
    known_hashes: HashMap<String, String>,
    planned_hashes: HashMap<String, String>,
    planned_destinations: HashMap<String, (String, FileStats)>,
}

impl PlanContext {
    pub fn new(project: &Path, known_hashes: HashMap<String, String>) -> Result<Self, String> {
        Ok(Self {
            canonical_project: fs::canonicalize(project).map_err(|e| e.to_string())?,
            files_root: project.join("files"),
            known_hashes,
            planned_hashes: HashMap::new(),
            planned_destinations: HashMap::new(),
        })
    }
}

fn has_supported_extension(path: &Path) -> bool {
    path.extension()
        .and_then(|ext| ext.to_str())
        .map(|ext| SUPPORTED_EXTENSIONS.contains(&ext.to_lowercase().as_str()))
        .unwrap_or(false)
}

fn is_inside_project(context: &PlanContext, source: &Path) -> bool {
    fs::canonicalize(source)
        .map(|path| path.starts_with(&context.canonical_project))
        .unwrap_or(false)
}

fn planned(
    file: &CollectedFile,
    kind: PlannedKind,
    reason: Option<String>,
    existing: Option<FileStats>,
) -> PlannedFile {
    PlannedFile {
        source_path: file.source_path.to_string_lossy().into_owned(),
        relative_path: file.relative_path.clone(),
        kind,
        reason,
        incoming: stats_of(&file.source_path),
        existing,
    }
}

fn skipped(file: &CollectedFile, kind: PlannedKind, reason: String) -> PlannedFile {
    planned(file, kind, Some(reason), None)
}

/// The hash and stats of what already sits at the destination, in the project or earlier in this drop.
fn existing_at_destination(context: &PlanContext, file: &CollectedFile) -> Option<(String, FileStats)> {
    let destination = context.files_root.join(&file.relative_path);
    if destination.is_file() {
        let hash = hash_file(&destination).unwrap_or_default();
        return Some((hash, stats_of(&destination)));
    }
    context
        .planned_destinations
        .get(&file.relative_path.to_lowercase())
        .cloned()
}

/// Decides between new, already there and conflict, once the file's content is known to be new to the project.
fn classify_destination(file: &CollectedFile, hash: String, context: &mut PlanContext) -> PlannedFile {
    match existing_at_destination(context, file) {
        None => {
            context.planned_hashes.insert(hash.clone(), file.relative_path.clone());
            context.planned_destinations.insert(
                file.relative_path.to_lowercase(),
                (hash, stats_of(&file.source_path)),
            );
            planned(file, PlannedKind::New, None, None)
        }
        Some((existing_hash, _)) if existing_hash == hash => skipped(
            file,
            PlannedKind::AlreadyInProject,
            format!("Already in project at {}", file.relative_path),
        ),
        Some((_, stats)) => {
            context.planned_hashes.insert(hash, file.relative_path.clone());
            planned(file, PlannedKind::Conflict, None, Some(stats))
        }
    }
}

/// Decides what an import would do with one file, and remembers it for the rest of the drop.
pub fn classify(file: &CollectedFile, context: &mut PlanContext) -> PlannedFile {
    let source = file.source_path.as_path();
    if is_inside_project(context, source) {
        return skipped(file, PlannedKind::Unsupported, "Already inside the project".into());
    }
    if !has_supported_extension(source) {
        return skipped(file, PlannedKind::Unsupported, "Unsupported file type".into());
    }
    let hash = match hash_file(source) {
        Ok(hash) => hash,
        Err(error) => {
            return skipped(file, PlannedKind::Unsupported, format!("Could not read file: {error}"))
        }
    };
    if let Some(path) = context.known_hashes.get(&hash) {
        return skipped(file, PlannedKind::AlreadyInProject, format!("Already in project at {path}"));
    }
    if let Some(path) = context.planned_hashes.get(&hash) {
        return skipped(file, PlannedKind::AlreadyInProject, format!("Already in this drop at {path}"));
    }
    classify_destination(file, hash, context)
}
```

### `plan_import.rs`
```rust
use std::path::Path;
use tauri::AppHandle;

use super::classify::{classify, PlanContext};
use super::planned_file::PlannedFile;
use super::version_store::read_known_hashes;
use super::walk::collect_files;
use crate::commands::projects::project_path::validate_project_path;
use crate::commands::projects::projects_root;

/// Walks the dropped paths and classifies every file found. Writes nothing.
fn plan_files(project: &Path, paths: &[String]) -> Result<Vec<PlannedFile>, String> {
    let mut context = PlanContext::new(project, read_known_hashes(project))?;
    let mut planned = Vec::new();
    for dropped in paths {
        for file in collect_files(Path::new(dropped))? {
            planned.push(classify(&file, &mut context));
        }
    }
    Ok(planned)
}

/// Reports what an import of the dropped files and folders would do, without changing anything.
/// Each file comes back as new, already in the project, a conflict (same path, different content) or unsupported.
/// The project path is checked first, because it comes from the webview.
#[tauri::command]
pub async fn plan_import(
    app: AppHandle,
    project_path: String,
    paths: Vec<String>,
) -> Result<Vec<PlannedFile>, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || plan_files(Path::new(&project_path), &paths))
        .await
        .map_err(|e| e.to_string())?
}
```

## Step 4: Register
- `commands/mod.rs`: add `pub mod story_index;`.
- `lib.rs`: add `commands::story_index::plan_import::plan_import,` to the `generate_handler!` list, keeping the others.

## Step 5: Housekeeping
`Directory.md`: add `commands/story_index/` with its files, and `commands/projects/project_path.rs`. There are no TypeDoc entries for Rust.

## Step 6: Verify (agent)
1. Run `cargo check` in `src-tauri` (one-line explanation before running). It must compile. Report warnings about unused code.
2. Confirm that `delete_project.rs` has no leftover copies of the moved functions, and that nothing outside the files listed above changed.

## User test (in `tauri dev`)
Make a folder `Test Folder` on your Desktop with: `Chapter 1.txt`, `Chapter 2.txt` (same text as chapter 1), `notes.md`, `cover.jpg`, `.hidden.txt` and `Sub/Chapter 3.txt`. Then call the command from the dev console, with your real project path:

```js
await window.__TAURI_INTERNALS__.invoke("plan_import", {
  projectPath: "C:\\Users\\<you>\\Cinnabar\\New Project",
  paths: ["C:\\Users\\<you>\\Desktop\\Test Folder"],
})
```

| Case | Expected |
|---|---|
| The folder above | `Test Folder/Chapter 1.txt`, `Test Folder/Notes.md`, `Test Folder/Sub/Chapter 3.txt` are `new`. `Chapter 2.txt` is `alreadyInProject` with reason `Already in this drop at Test Folder/Chapter 1.txt`. `cover.jpg` is `unsupported`. `.hidden.txt` doesn't appear |
| Copy `Test Folder/Chapter 1.txt` into `<project>\files\Test Folder\` unchanged, then run again | It is `alreadyInProject`: `Already in project at Test Folder/Chapter 1.txt` |
| Change that copy's text, then run again | It is a `conflict`, with `existing` holding the copy's size and date |
| Drop a file from inside the project's `files\` folder | `unsupported`: `Already inside the project` |
| A single dropped file | `relativePath` is just its name |
| A path that doesn't exist | Error `Not found: ...` |
| A `projectPath` outside `~\Cinnabar` | Error `Not inside the Cinnabar folder`, and nothing is read |
| Two single files named `a.txt` from different folders, different text | The first is `new` and the second is a `conflict` |
| Nothing is written | `files\` and `.cinnabar\` are unchanged after every call |

## Done when
- `cargo check` passes and every row above behaves as expected.
- `delete_project` still works (delete a throwaway project).

---

## Your questions in `add_project.rs`
- **Yes, `~/Cinnabar` is the folder holding all projects.** It is not created once. `create_dir_all` makes it the first time a project is added, and every later add reuses it.
- **`write_json` is the helper that writes a JSON file:** it writes a temporary file and then renames it, so a crash can't leave half a file. The seed files are the first JSON files a project gets. E2 and E3 will reuse it, so it will move out of `add_project.rs` at that point.

Once E1 passes, E2 is `execute_import` for new files, Keep both and the batch record, plus `list_batches`. Want me to write it after you've tested E1?