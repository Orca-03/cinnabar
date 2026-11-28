//! The `execute_import` command: copies the classified files into a batch.
//!
//! This is the second phase of an import. It runs after the user has answered any conflict
//! questions, and it plans the import again, because the disk may have changed since the first plan.

use std::collections::HashMap;
use std::path::Path;
use serde::{Deserialize, Serialize};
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

/// Why a path conflict is skipped when the user made no decision.
const CONFLICT_SKIP_REASON: &str = "A different file is already at this path";

/// What `commit_import` returns: the saved batch, and every file skipped in this drop.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExecuteImportResult {
    pub batch: ImportBatch,
    pub skipped: Vec<BatchFile>,
}

/// Builds the skipped record. It is added to the batch once, but always returned, so a re-dropped
/// file still shows up in the message.
fn record_skipped_file(
    batch: &mut ImportBatch,
    file: &ClassifiedImportFile,
    reason: Option<String>,
) -> BatchFile {
    let record = BatchFile {
        source_path: file.source_path.clone(),
        path: file.relative_path_in_files.clone(),
        stage: FileStagingState::Skipped,
        skip_reason: reason,
        size_and_time: file.incoming_file.clone(),
    };
    let already_recorded = batch
        .files
        .iter()
        .any(|existing| existing.stage == FileStagingState::Skipped && existing.source_path == record.source_path);
    if !already_recorded {
        batch.files.push(record.clone());
    }
    record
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


/// Does what the plan says for one file. Returns the skipped record if the file was skipped, or
/// nothing if it was imported.
fn import_classified_file(
    project_folder: &Path,
    file: &ClassifiedImportFile,
    decisions: &Decisions,
    batch: &mut ImportBatch,
) -> Result<Option<BatchFile>, String> {
    match file.context_result {
        ImportContextResult::NewFile => {
            copy_and_record(project_folder, file, &file.relative_path_in_files, batch)?;
            Ok(None)
        }
        ImportContextResult::PathConflict => match decisions.get(&file.source_path) {
            Some(ImportDecision::KeepBoth) => {
                let relative_path = find_free_relative_path(
                    &project_folder.join("files"),
                    &file.relative_path_in_files,
                );
                copy_and_record(project_folder, file, &relative_path, batch)?;
                Ok(None)
            }
            Some(ImportDecision::Replace) => {
                replace_and_record(project_folder, file, batch)?;
                Ok(None)
            }
            None => Ok(Some(record_skipped_file(
                batch,
                file,
                Some(CONFLICT_SKIP_REASON.to_string()),
            ))),
        },
        ImportContextResult::AlreadyInProject | ImportContextResult::NotImportable => Ok(Some(
            record_skipped_file(batch, file, file.skip_reason.clone()),
        )),
    }
}

/// Loads the batch, plans the import again, checks that every conflict has a decision, then
/// imports each file into the batch. Nothing is copied until those checks pass. If a file fails
/// partway, the files before it stay imported and recorded.
///
fn commit_files_to_batch(
    project_folder: &Path,
    batch_id: &str,
    paths_to_import: &[String],
    decisions: &Decisions,
) -> Result<ExecuteImportResult, String> {
    let mut batch = parse_batch_by_id(project_folder, batch_id)?;
    if !batch.is_active() {
        return Err("Batch is no longer open".into());
    }
    let classified_files = plan_files_to_import(project_folder, paths_to_import)?;
    let mut skipped = Vec::new();
    for file in &classified_files {
        if let Some(record) = import_classified_file(project_folder, file, decisions, &mut batch)? {
            skipped.push(record);
        }
    }
    write_batch(project_folder, &batch)?;
    Ok(ExecuteImportResult { batch, skipped })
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
) -> Result<ExecuteImportResult, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || {
        commit_files_to_batch(Path::new(&project_path), &batch_id, &paths_to_import, &decisions)
    })
    .await
    .map_err(|e| e.to_string())?
}