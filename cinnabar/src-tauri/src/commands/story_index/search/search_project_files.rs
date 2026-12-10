use tauri::State;

use super::search_files_via_entries::search_files_via_entries;
use super::search_index::{SearchFilter, SearchHit};
use super::search_state::SearchState;

/// Finds project files by searching the entries. Uses the index built by `reload_search_index`.
#[tauri::command]
pub fn search_project_files(
    state: State<'_, SearchState>,
    project_path: String,
    query: String,
    filter: SearchFilter,
) -> Result<Vec<SearchHit>, String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    match (*guard).as_ref() {
        Some((path, index)) if *path == project_path => Ok(search_files_via_entries(index, &query, &filter)),
        _ => Err("Search index is not built for this project".into()),
    }
}