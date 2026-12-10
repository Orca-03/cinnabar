use chrono::Local;
use serde::Serialize;
use serde_json::{json, Value};
use std::path::Path;
use tauri::AppHandle;

use super::summarize_extraction::summarize_extraction;
use super::build_extraction_file_name::build_extraction_file_name;
use super::mark_files_extracted::mark_files_extracted;
use super::parse_extraction_output::parse_extraction_output;
use super::run_python_extraction::run_python_extraction;
use super::write_extraction_file::write_extraction_file;
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;
use crate::commands::story_index::import::batch::batch_record::{BatchFile, FileStagingState, ImportBatch};
use crate::commands::story_index::import::batch::write_batch::{batch_file_path, find_active_batch, write_batch};

/// What `extract` returns: how many files were extracted, and an error line per file that failed.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ExtractResult {
    pub extracted: usize,
    pub errors: Vec<String>,
}

/// What is saved for one file.
fn build_extraction(file: &BatchFile, result: &Value) -> Value {
    json!({ "path": file.path, "metadata": result["metadata"], "entities": result["entities"] })
}

/// Saves each file's extraction and marks it extracted. A file Python could not read stays staged.
fn save_results(
    project_folder: &Path,
    batch: &mut ImportBatch,
    staged: &[BatchFile],
    results: &[Value],
) -> Result<ExtractResult, String> {
    let date = Local::now().format("%Y-%m-%d").to_string();
    let mut extracted = 0;
    let mut errors = Vec::new();
    for (file, result) in staged.iter().zip(results) {
        if let Some(error) = result.get("error").and_then(Value::as_str) {
            errors.push(format!("{}: {error}", file.path));
            continue;
        }
        let name = build_extraction_file_name(&file.path, &date);
        write_extraction_file(project_folder, &name, &build_extraction(file, result))?;
        if let Err(error) =
            summarize_extraction(project_folder, &batch.id, &batch.created_at, &file.path, result)
        {
            errors.push(format!("{}: {error}", file.path));
            continue;
        }
        mark_files_extracted(batch, std::slice::from_ref(&file.path));
        write_batch(project_folder, batch)?;
        extracted += 1; 


    }
    Ok(ExtractResult { extracted, errors })
}


// ... existing code, and in save_results replace the loop body:

fn run_extraction(project_folder: &Path) -> Result<ExtractResult, String> {
    let mut batch = find_active_batch(project_folder).ok_or("No active batch")?;
    let staged: Vec<BatchFile> = batch
        .files
        .iter()
        .filter(|file| file.stage == FileStagingState::Staged)
        .cloned()
        .collect();
    if staged.is_empty() {
        return Ok(ExtractResult { extracted: 0, errors: Vec::new() });
    }
    let batch_json = batch_file_path(project_folder, &batch.id);
    let stdout = run_python_extraction(&batch_json, project_folder)?;
    let results = parse_extraction_output(&stdout)?;
    if results.len() != staged.len() {
        return Err("Python returned a different number of results than files".into());
    }
    save_results(project_folder, &mut batch, &staged, &results)
}

/// Extracts the staged files of the active batch with Python and saves one file per source in
/// `.cinnabar/extractions`. From JavaScript: `invoke("extract", { projectPath })`.
#[tauri::command]
pub async fn extract(app: AppHandle, project_path: String) -> Result<ExtractResult, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    tauri::async_runtime::spawn_blocking(move || run_extraction(Path::new(&project_path)))
        .await
        .map_err(|e| e.to_string())?
}