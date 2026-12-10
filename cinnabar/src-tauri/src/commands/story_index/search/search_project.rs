use tauri::State;

use super::search_index::{search_index, SearchFilter, SearchHit};
use super::search_state::SearchState;

/// Searches the index built by `reload_search_index`.
#[tauri::command]
pub fn search_project(
    state: State<'_, SearchState>,
    project_path: String,
    query: String,
    filter: SearchFilter,
) -> Result<Vec<SearchHit>, String> {
    let guard = state.0.lock().map_err(|e| e.to_string())?;
    match (*guard).as_ref() {
        Some((path, index)) if *path == project_path => Ok(search_index(index, &query, &filter)),
        _ => Err("Search index is not built for this project".into()),
    }
}
