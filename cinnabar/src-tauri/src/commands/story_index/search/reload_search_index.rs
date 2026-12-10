use std::path::Path;
use tauri::{AppHandle, State};

use super::build_index::build_index;
use super::collect_documents::collect_documents;
use super::search_state::SearchState;
use crate::commands::projects::projects_root;
use crate::commands::projects::validate_project_path::validate_project_path;

/// Reads the project's entries and text files into an in-memory index. Returns the document count.
#[tauri::command]
pub async fn reload_search_index(
    app: AppHandle,
    state: State<'_, SearchState>,
    project_path: String,
) -> Result<usize, String> {
    let root = projects_root(&app)?;
    validate_project_path(&root, Path::new(&project_path))?;
    let folder = project_path.clone();
    let index = tauri::async_runtime::spawn_blocking(move || build_index(collect_documents(Path::new(&folder))))
        .await
        .map_err(|e| e.to_string())?;
    let count = index.docs.len();
    *state.0.lock().map_err(|e| e.to_string())? = Some((project_path, index));
    Ok(count)
}
