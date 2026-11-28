//! The `execute_import` command: copies the classified files into a batch.
//!
//! This is the second phase of an import. It runs after the user has answered any conflict
//! questions, and it plans the import again, because the disk may have changed since the first plan.

use std::collections::HashMap;
use std::path::Path;

use serde::Deserialize;
use tauri::AppHandle;

use super::copy_file_into_project::copy_file_into_project;
use super::find_free_relative_path::find_free_relative_path;
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;
use crate::commands::story_index::import::batch::batch_record::{BatchFile, FileStagingState, ImportBatch};
use crate::commands::story_index::import::batch::write_batch::{parse_batch_by_id, write_batch};
use crate::commands::story_index::import::import_files::classified_import_file::{
    ClassifiedImportFile, FileSizeAndTime, ImportContextResult,
};
use crate::commands::story_index::import::import_files::plan_import::plan_files_to_import;

/// What the user chose for a file whose path already exists in the project.
#[derive(Deserialize, Clone, Copy)]
#[serde(rename_all = "camelCase")]
pub enum ImportDecision {
    /// The existing file goes to the Recycle Bin and the new one takes its place.
    Replace,
    /// Both stay. The new file gets ` (2)`, ` (3)` and so on added to its name.
    KeepBoth,
}

/// The user's choices, keyed by each file's `source_path`.
type Decisions = HashMap<String, ImportDecision>;

/// Finds the first path conflict that has no decision, or `None` if every conflict is answered.
fn find_undecided_conflict<'a>(
    classified_files: &'a [ClassifiedImportFile],
    decisions: &Decisions,
) -> Option<&'a str> {
    classified_files
        .iter()
        .filter(|file| matches!(file.context_result, ImportContextResult::PathConflict))
        .find(|file| !decisions.contains_key(&file.source_path))
        .map(|file| file.source_path.as_str())
}

/// Adds a skipped file and its reason to the batch (in memory only). A file already recorded as
/// skipped from the same source is not added twice.
fn record_skipped_file(batch: &mut ImportBatch, file: &ClassifiedImportFile) {
    let already_recorded = batch
        .files
        .iter()
        .any(|record| record.stage == FileStagingState::Skipped && record.source_path == file.source_path);
    if already_recorded {
        return;
    }
    batch.files.push(BatchFile {
        source_path: file.source_path.clone(),
        path: file.relative_path_in_files.clone(),
        stage: FileStagingState::Skipped,
        skip_reason: file.skip_reason.clone(),
        size_and_time: file.incoming_file.clone(),
    });
}

/// Copies one file into the project at the given path, adds it to the batch as staged and saves the
/// batch. Saving after every file keeps the record matching the disk if a later file fails.
///
/// Used by: `import_classified_file`, `replace_and_record`
fn copy_and_record(
    project_folder: &Path,
    file: &ClassifiedImportFile,
    relative_path: &str,
    batch: &mut ImportBatch,
) -> Result<(), String> {
    let destination = project_folder.join("files").join(relative_path);
    copy_file_into_project(Path::new(&file.source_path), &destination)?;
    batch.files.push(BatchFile {
        source_path: file.source_path.clone(),
        path: relative_path.to_string(),
        stage: FileStagingState::Staged,
        skip_reason: None,
        size_and_time: FileSizeAndTime::read_from(&destination),
    });
    write_batch(project_folder, batch)
}

/// Moves the existing file at the destination to the Recycle Bin, then copies the new one there. If
/// the copy fails, the old file is still in the Recycle Bin and can be restored by hand.
fn replace_and_record(
    project_folder: &Path,
    file: &ClassifiedImportFile,
    batch: &mut ImportBatch,
) -> Result<(), String> {
    let relative_path = &file.relative_path_in_files;
    let existing = project_folder.join("files").join(relative_path);
    trash::delete(&existing).map_err(|e| e.to_string())?;
    let lowercase_path = relative_path.to_lowercase();
    batch
        .files
        .retain(|record| record.path.to_lowercase() != lowercase_path);
    copy_and_record(project_folder, file, relative_path, batch)
}

/// Does what the plan says for one file: copy a new file, resolve a conflict by the user's
/// decision, or record a skip.
fn import_classified_file(
    project_folder: &Path,
    file: &ClassifiedImportFile,
    decisions: &Decisions,
    batch: &mut ImportBatch,
) -> Result<(), String> {
    match file.context_result {
        ImportContextResult::NewFile => {
            copy_and_record(project_folder, file, &file.relative_path_in_files, batch)
        }
        ImportContextResult::PathConflict => match decisions.get(&file.source_path) {
            Some(ImportDecision::KeepBoth) => {
                let relative_path = find_free_relative_path(
                    &project_folder.join("files"),
                    &file.relative_path_in_files,
                );
                copy_and_record(project_folder, file, &relative_path, batch)
            }
            Some(ImportDecision::Replace) => replace_and_record(project_folder, file, batch),
            None => Err(format!("No decision for conflict: {}", file.source_path)),
        },
        ImportContextResult::AlreadyInProject | ImportContextResult::NotImportable => {
            record_skipped_file(batch, file);
            Ok(())
        }
    }
}

/// Loads the batch, plans the import again, checks that every conflict has a decision, then
/// imports each file into the batch. Nothing is copied until those checks pass. If a file fails
/// partway, the files before it stay imported and recorded.
///
/// # Errors
/// "Batch is no longer open", "No decision for conflict: ...", or the system's error text.
fn commit_files_to_batch(
    project_folder: &Path,
    batch_id: &str,
    paths_to_import: &[String],
    decisions: &Decisions,
) -> Result<ImportBatch, String> {
    let mut batch = parse_batch_by_id(project_folder, batch_id)?;
    if !batch.is_active() {
        return Err("Batch is no longer open".into());
    }
    let classified_files = plan_files_to_import(project_folder, paths_to_import)?;
    if let Some(source_path) = find_undecided_conflict(&classified_files, decisions) {
        return Err(format!("No decision for conflict: {source_path}"));
    }
    for file in &classified_files {
        import_classified_file(project_folder, file, decisions, &mut batch)?;
    }
    write_batch(project_folder, &batch)?;
    Ok(batch)
}

/// Copies the files that `plan_import` classified into an open batch.
///
/// The project path comes from the webview, so it is checked first. `decisions` must answer every
/// conflict. From JavaScript:
/// `invoke("execute_import", { projectPath, batchId, pathsToImport, decisions })`, where `decisions`
/// is an object such as `{ "C:\\...\\Chapter 1.txt": "keepBoth" }`.
#[tauri::command]
pub async fn execute_import(
    app: AppHandle,
    project_path: String,
    batch_id: String,
    paths_to_import: Vec<String>,
    decisions: HashMap<String, ImportDecision>,
) -> Result<ImportBatch, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || {
        commit_files_to_batch(Path::new(&project_path), &batch_id, &paths_to_import, &decisions)
    })
    .await
    .map_err(|e| e.to_string())?
}