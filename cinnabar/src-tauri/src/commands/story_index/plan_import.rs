//! The `plan_import` command: reports what an import would do, without doing it.
//!
//! This is the first phase of an import. The frontend shows the result to the user (and asks about
//! any conflicts) before anything is copied, so cancelling at this point leaves the project untouched.

use std::path::Path;
use tauri::AppHandle;

use super::classify_dropped_file::{classify_dropped_file, DropPlanningState};
use super::list_dropped_files::list_dropped_files;
use super::planned_import_file::PlannedImportFile;
use super::read_recorded_content_hashes::read_recorded_content_hashes;
use crate::commands::projects::validate_project_path::validate_project_path;
use crate::commands::projects::projects_root;

/// Walks the dropped paths and classifies every file found. Writes nothing.
///
/// The results follow the order of the drop, and files inside a folder follow their name order.
/// Files are classified one after another, because each decision depends on the files before it.
/// Every file that is not skipped as unsupported is read in full to fingerprint it, so a large drop
/// takes a while.
///
/// # Arguments
/// * `project_folder` - The project folder, already validated.
/// * `dropped_paths` - The dropped files and folders.
///
/// # Returns
/// One `PlannedImportFile` for each file found.
///
/// # Errors
/// The first error from listing the files: a dropped path that does not exist, or a folder that
/// cannot be read. No partial plan is returned.
///
/// Used by: `plan_import`
fn plan_dropped_paths(
    project_folder: &Path,
    dropped_paths: &[String],
) -> Result<Vec<PlannedImportFile>, String> {
    let mut state = DropPlanningState::new(
        project_folder,
        read_recorded_content_hashes(project_folder),
    )?;
    let mut planned_files = Vec::new();
    for dropped_path in dropped_paths {
        for file in list_dropped_files(Path::new(dropped_path))? {
            planned_files.push(classify_dropped_file(&file, &mut state));
        }
    }
    Ok(planned_files)
}

/// Reports what an import of the dropped files and folders would do, without changing anything.
///
/// Each file comes back as a new file, already in the project, a path conflict (same path, different
/// content) or not importable. See `PlannedImportFile` for the fields. Nothing is created, copied or
/// deleted.
///
/// The project path comes from the webview, so it is checked first. It must be a real project folder
/// directly inside the Cinnabar folder. The planning itself runs on a separate thread, because
/// reading and fingerprinting many large files would otherwise block the app's other commands.
///
/// From JavaScript it is called as `invoke("plan_import", { projectPath, droppedPaths })`.
///
/// # Arguments
/// * `app` - The app handle, used to find the Cinnabar folder.
/// * `project_path` - The absolute path of the project folder.
/// * `dropped_paths` - The absolute paths of the dropped files and folders.
///
/// # Returns
/// One `PlannedImportFile` for each file found in the dropped paths.
///
/// # Errors
/// The messages from `validate_project_path` for a bad project path, or the error from
/// `plan_dropped_paths` for a dropped path that cannot be read.
#[tauri::command]
pub async fn plan_import(
    app: AppHandle,
    project_path: String,
    dropped_paths: Vec<String>,
) -> Result<Vec<PlannedImportFile>, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || {
        plan_dropped_paths(Path::new(&project_path), &dropped_paths)
    })
    .await
    .map_err(|e| e.to_string())?
}
