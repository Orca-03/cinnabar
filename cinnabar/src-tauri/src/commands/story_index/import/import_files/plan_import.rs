//! The `plan_import` command: reports what an import would do, without doing it.
//!
//! This is the first phase of an import. The frontend shows the result to the user (and asks about
//! any conflicts) before anything is copied, so cancelling at this point leaves the project untouched.

use std::path::Path;
use tauri::AppHandle;

use super::classify_import_file::{classify_import_file, ImportContext};
use super::list_import_file::list_import_file;
use super::classified_import_file::ClassifiedImportFile;
use crate::commands::story_index::indexing::read_recorded_content_hashes::read_recorded_content_hashes;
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
/// * `paths_to_import` - The dropped files and folders.
///
/// # Returns
/// One `ClassifiedImportFile` for each file found.
///
/// # Errors
/// The first error from listing the files: a dropped path that does not exist, or a folder that
/// cannot be read. No partial plan is returned.
///
/// Used by: `plan_import`
pub (crate) fn plan_files_to_import(
    project_folder: &Path,
    paths_to_import: &[String],
) -> Result<Vec<ClassifiedImportFile>, String> {
    let mut state = ImportContext::new(
        project_folder,
        read_recorded_content_hashes(project_folder),
    )?;
    let mut planned_files = Vec::new();
    for dropped_path in paths_to_import {
        for file in list_import_file(Path::new(dropped_path))? {
            planned_files.push(classify_import_file(&file, &mut state));
        }
    }
    Ok(planned_files)
}

/// Reports what an import of the dropped files and folders would do, without changing anything.
///
/// Each file comes back as a new file, already in the project, a path conflict (same path, different
/// content) or not importable. See `ClassifiedImportFile` for the fields. Nothing is created, copied or
/// deleted.
///
/// The project path comes from the webview, so it is checked first. It must be a real project folder
/// directly inside the Cinnabar folder. The import_files itself runs on a separate thread, because
/// reading and fingerprinting many large files would otherwise block the app's other commands.
///
/// From JavaScript it is called as `invoke("plan_import", { paths_to_import})`.
///
/// # Arguments
/// * `app` - The app handle, used to find the Cinnabar folder.
/// * `project_path` - The absolute path of the project folder.
/// * `paths_to_import` - The absolute paths of the dropped files and folders.
///
/// # Returns
/// One `ClassifiedImportFile` for each file found in the dropped paths.
///
/// # Errors
/// The messages from `validate_project_path` for a bad project path, or the error from
/// `plan_files_to_import` for a dropped path that cannot be read.
#[tauri::command]
pub async fn plan_import(
    app: AppHandle,
    project_path: String,
    paths_to_import: Vec<String>,
) -> Result<Vec<ClassifiedImportFile>, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || {
        plan_files_to_import(Path::new(&project_path), &paths_to_import)
    })
    .await
    .map_err(|e| e.to_string())?
}
