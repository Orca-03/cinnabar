use std::fs;
use std::path::{Path, PathBuf};

use serde_json::{json, Value};
use tauri::Manager;

const PROJECTS_FOLDER: &str = "Cinnabar";
const SCHEMA_VERSION: u32 = 1;
const METADATA_DIRS: [&str; 4] = ["versions", "runs", "extractions", "entries"];
const DEFAULT_PROJECT_NAME: &str = "New Project";

// Multiple questions for this one
// This should only appear or run once when cinnabar isn't set up yet, but should cinnabar even have a root folder?
// I guess so,  a projects folder holding all the projects is that what this is?


/// The folder that holds all projects: Cinnabar inside the user's home folder.
fn projects_root(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let home = app.path().home_dir().map_err(|e| e.to_string())?;
    Ok(home.join(PROJECTS_FOLDER))
}


/// The first project name that has no folder yet: "New Project", "New Project 2", and so on.
fn find_free_name(parent: &Path) -> String {
    let mut name = DEFAULT_PROJECT_NAME.to_string();
    let mut number = 2;
    while parent.join(&name).exists() {
        name = format!("{DEFAULT_PROJECT_NAME} {number}");
        number += 1;
    }
    name
}

/// Creates the working tree folder and the metadata folders.
fn create_directories(root: &Path) -> Result<(), String> {
    fs::create_dir_all(root.join("files")).map_err(|e| e.to_string())?;
    for name in METADATA_DIRS {
        fs::create_dir_all(root.join(".cinnabar").join(name)).map_err(|e| e.to_string())?;
    }
    Ok(())
}

// What's this JSON file for?
/// Writes a JSON file by writing a temporary file first, then renaming it.
fn write_json(path: &Path, value: &Value) -> Result<(), String> {
    let temp = path.with_extension("json.tmp");
    let text = serde_json::to_string_pretty(value).map_err(|e| e.to_string())?;
    fs::write(&temp, text).map_err(|e| e.to_string())?;
    fs::rename(&temp, path).map_err(|e| e.to_string())
}

/// A pending group with nothing in it.
fn empty_pending_group() -> Value {
    json!({ "count": 0, "names": [] })
}

/// Writes the starting JSON files. project.json goes last, so a folder only counts as a project once it exists.
fn write_seed_files(root: &Path, name: &str) -> Result<(), String> {
    let metadata = root.join(".cinnabar");
    write_json(
        &metadata.join("file-version-index.json"),
        &json!({ "schemaVersion": SCHEMA_VERSION, "files": [] }),
    )?;
    write_json(
        &metadata.join("entries").join("index.json"),
        &json!({ "schemaVersion": SCHEMA_VERSION, "entries": [] }),
    )?;
    write_json(
        &metadata.join("extraction-summary.json"),
        &json!({
            "schemaVersion": SCHEMA_VERSION,
            "name": name,
            "lastModified": null,
            "pending": {
                "New": empty_pending_group(),
                "Updated": empty_pending_group(),
                "Merged": empty_pending_group(),
            },
        }),
    )?;
    write_json(
        &metadata.join("project.json"),
        &json!({
            "schemaVersion": SCHEMA_VERSION,
            "name": name,
            "cover": null,
            "lastReviewed": null,
        }),
    )
}

/// Builds the whole project structure at the given folder.
fn build_project(root: &Path, name: &str) -> Result<(), String> {
    create_directories(root)?;
    write_seed_files(root, name)
}

/// Creates a new project folder under Cinnabar in the home folder and returns its path.
/// If anything fails, the half-built folder is removed. This is safe because the name was free, so the folder is new.
#[tauri::command]
pub async fn add_project(app: tauri::AppHandle) -> Result<String, String> {
    let parent = projects_root(&app)?;
    let name = find_free_name(&parent);
    let root = parent.join(&name);
    if let Err(error) = build_project(&root, &name) {
        let _ = fs::remove_dir_all(&root);
        return Err(error);
    }
    Ok(root.to_string_lossy().into_owned())
}