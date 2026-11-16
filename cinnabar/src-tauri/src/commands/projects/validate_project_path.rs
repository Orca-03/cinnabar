//! Checks that a path really is a Cinnabar project folder.
//!
//! The project path always arrives from the webview, which cannot be trusted to send a safe value.
//! Every command that reads or changes a project calls [`validate_project_path`] first, so a wrong
//! or hostile path is refused before any file is touched.

use std::fs;
use std::path::Path;

/// Tells whether a path is a symbolic link.
///
/// The path itself is examined and never followed. Rust may not report Windows junctions as links,
/// so [`validate_project_path`] also compares the parent folder, which catches them.
///
/// # Arguments
/// * `path` - The path to examine.
///
/// # Returns
/// `true` if the path is a symbolic link, `false` if it is a normal file or folder.
///
/// # Errors
/// The system's error text if the path cannot be read, for example because it does not exist.
///
/// Used by: [`validate_project_path`]
fn is_symbolic_link(path: &Path) -> Result<bool, String> {
    fs::symlink_metadata(path)
        .map(|meta| meta.file_type().is_symlink())
        .map_err(|e| e.to_string())
}

/// Tells whether a folder holds a project settings file (`.cinnabar/project-settings.json`).
///
/// Only the file's existence is checked, not its content. A project whose settings file is damaged
/// still counts as a project, so it can still be listed as unreadable and deleted.
///
/// # Arguments
/// * `path` - The folder to look inside.
///
/// # Returns
/// `true` if `.cinnabar/project-settings.json` exists inside the folder.
///
/// Used by: [`validate_project_path`]
fn has_project_settings_file(path: &Path) -> bool {
    path.join(".cinnabar").join("project-settings.json").is_file()
}

/// Refuses any path that is not a real project folder directly inside the Cinnabar folder.
///
/// The checks run in this order, and the first failure is returned:
///
/// ```text
/// 1. The path is a folder                        -> "Project folder not found"
/// 2. The path is not a symbolic link             -> "Project folder is a link"
/// 3. Its parent is the Cinnabar folder           -> "Not inside the Cinnabar folder"
/// 4. It contains .cinnabar/project-settings.json -> "Not a Cinnabar project"
/// ```
///
/// Both paths are resolved first (links, `..` parts and letter case are normalised), so none of
/// them can be used to get around check 3. On Windows the resolved paths start with `\\?\`, which
/// is fine because both sides have it. Check 3 also rejects the Cinnabar folder itself and any
/// folder deeper than one level, such as a project's `files` folder.
///
/// # Arguments
/// * `root` - The Cinnabar folder that holds all projects.
/// * `path` - The project folder to check, as sent by the webview.
///
/// # Returns
/// `Ok(())` if the path is a real project folder.
///
/// # Errors
/// One of the messages above, or the system's error text if a path cannot be resolved.
///
/// Used by: `delete_project`, `plan_import`
pub fn validate_project_path(root: &Path, path: &Path) -> Result<(), String> {
    if !path.is_dir() {
        return Err("Project folder not found".into());
    }
    if is_symbolic_link(path)? {
        return Err("Project folder is a link".into());
    }
    let canonical_root = fs::canonicalize(root).map_err(|e| e.to_string())?;
    let canonical_path = fs::canonicalize(path).map_err(|e| e.to_string())?;
    if canonical_path.parent() != Some(canonical_root.as_path()) {
        return Err("Not inside the Cinnabar folder".into());
    }
    if !has_project_settings_file(&canonical_path) {
        return Err("Not a Cinnabar project".into());
    }
    Ok(())
}