//! Finds every file inside the files and folders the user dropped.
//!
//! A dropped folder is searched through all its subfolders. Hidden entries and links are skipped, and
//! the results come back in the same order every time, so a plan is repeatable.

use std::fs;
use std::path::{Path, PathBuf};

/// One file found inside a dropped file or folder.
pub struct ImportCandidate {
    /// The file's absolute path where it was dropped from.
    pub source_path: PathBuf,
    /// Where the file would sit inside the project's `files` folder, starting with the dropped
    /// folder's own name. Always uses `/` as the separator, even on Windows.
    pub relative_path_in_files: String,
}

/// Tells whether a file or folder name marks a hidden entry.
///
/// A name is hidden if it starts with a dot (`.git`, `.hidden.txt`). The Windows "hidden" file
/// attribute is not checked.
///
/// # Arguments
/// * `name` - The name of the file or folder, without its path.
///
/// Used by: `add_candidates_in_folder`, `list_import_file`
fn is_hidden_name(name: &str) -> bool {
    name.starts_with('.')
}

/// Tells whether a path is a symbolic link. A path that cannot be read counts as not a link.
///
/// Links are skipped so a link can never lead the walk outside the dropped folder or into a loop.
///
/// # Arguments
/// * `path` - The path to examine.
///
/// Used by: `add_candidates_in_folder`, `list_import_file`
fn is_symbolic_link_ignoring_errors(path: &Path) -> bool {
    fs::symlink_metadata(path)
        .map(|metadata| metadata.file_type().is_symlink())
        .unwrap_or(false)
}

/// Adds every file under a folder to a list, going through subfolders one after another.
///
/// Entries are sorted by name before they are visited, so the order does not depend on the file
/// system. Hidden entries and links are skipped. Folders are entered, and their files get a
/// relative path that continues the prefix.
///
/// # Arguments
/// * `folder` - The folder to read.
/// * `relative_prefix` - The relative path of this folder, such as `Harry Potter/Sub`. Each file's
///   relative path is this prefix, a `/`, and the file's name.
/// * `found_files` - The list that found files are added to.
///
/// # Errors
/// The system's error text if the folder cannot be read. One unreadable folder stops the whole walk,
/// so a plan is never based on half a folder.
///
/// Used by: `list_import_file`
fn add_candidates_in_folder(
    folder: &Path,
    relative_prefix: &str,
    found_files: &mut Vec<ImportCandidate>,
) -> Result<(), String> {
    let mut entries = fs::read_dir(folder)
        .map_err(|e| e.to_string())?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|e| e.to_string())?;
    entries.sort_by_key(|entry| entry.file_name());
    for entry in entries {
        let name = entry.file_name().to_string_lossy().into_owned();
        let path = entry.path();
        if is_hidden_name(&name) || is_symbolic_link_ignoring_errors(&path) {
            continue;
        }
        let relative_path = format!("{relative_prefix}/{name}");
        if path.is_dir() {
            add_candidates_in_folder(&path, &relative_path, found_files)?;
        } else if path.is_file() {
            found_files.push(ImportCandidate { source_path: path, relative_path_in_files: relative_path });
        }
    }
    Ok(())
}

/// Lists the files inside one dropped file or folder.
///
/// ```text
/// dropped folder "Harry Potter"   -> "Harry Potter/Chapter 1.txt", "Harry Potter/Sub/Chapter 3.txt"
/// dropped file   "notes.md"       -> "notes.md"
/// dropped hidden or linked path   -> nothing
/// ```
///
/// # Arguments
/// * `dropped_path` - One path from the drop, either a file or a folder.
///
/// # Returns
/// The files found, with their absolute source paths and their relative paths.
///
/// # Errors
/// "Dropped path has no name" for a path such as a drive root, "Not found: ..." if the path does not
/// exist, or the error from `add_candidates_in_folder` if a folder cannot be read.
///
/// Used by: `plan_files_to_import`
pub fn list_import_file(dropped_path: &Path) -> Result<Vec<ImportCandidate>, String> {
    let name = dropped_path
        .file_name()
        .ok_or_else(|| "Dropped path has no name".to_string())?
        .to_string_lossy()
        .into_owned();
    if is_hidden_name(&name) || is_symbolic_link_ignoring_errors(dropped_path) {
        return Ok(Vec::new());
    }
    let mut found_files = Vec::new();
    if dropped_path.is_dir() {
        add_candidates_in_folder(dropped_path, &name, &mut found_files)?;
    } else if dropped_path.is_file() {
        found_files.push(ImportCandidate {
            source_path: dropped_path.to_path_buf(),
            relative_path_in_files: name,
        });
    } else {
        return Err(format!("Not found: {}", dropped_path.display()));
    }
    Ok(found_files)
}