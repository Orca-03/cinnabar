use std::fs;
use std::path::Path;

/// Whether the path is a symbolic link. Fails if the path cannot be read.
fn is_link(path: &Path) -> Result<bool, String> {
    fs::symlink_metadata(path)
        .map(|meta| meta.file_type().is_symlink())
        .map_err(|e| e.to_string())
}

/// Whether the folder holds a project settings file.
fn has_settings_file(path: &Path) -> bool {
    path.join(".cinnabar").join("project-settings.json").is_file()
}

/// Checks that the path is a real project folder directly inside the Cinnabar folder.
/// Both paths are resolved first, so links, `..` parts and letter case cannot get around the check.
/// On Windows the resolved paths start with `\\?\`, which is fine because both sides have it.
fn validate_project_path(root: &Path, path: &Path) -> Result<(), String> {
    if !path.is_dir() {
        return Err("Project folder not found".into());
    }
    if is_link(path)? {
        return Err("Project folder is a link".into());
    }
    let canonical_root = fs::canonicalize(root).map_err(|e| e.to_string())?;
    let canonical_path = fs::canonicalize(path).map_err(|e| e.to_string())?;
    if canonical_path.parent() != Some(canonical_root.as_path()) {
        return Err("Not inside the Cinnabar folder".into());
    }
    if !has_settings_file(&canonical_path) {
        return Err("Not a Cinnabar project".into());
    }
    Ok(())
}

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
