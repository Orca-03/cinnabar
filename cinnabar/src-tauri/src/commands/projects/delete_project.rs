use std::fs;
use std::path::Path;
use super::validate_project_path::validate_project_path;

/// Moves the folder and everything in it to the Recycle Bin.
fn move_to_recycle_bin(path: &Path) -> Result<(), String> {
    trash::delete(path).map_err(|e| e.to_string())
}

/// Moves a project folder to the Recycle Bin.
/// Refuses anything that is not a project folder directly inside the Cinnabar folder, because the path comes from the webview.
/// A project whose settings file cannot be read is still deletable, since only the file's existence is checked.
#[tauri::command]
pub async fn delete_project(app: tauri::AppHandle, path: String) -> Result<(), String> {
    let root = super::projects_root(&app)?;
    let path = Path::new(&path);
    validate_project_path(&root, path)?;
    move_to_recycle_bin(path)
}
