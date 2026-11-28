//! Finds a name for a file that does not clash with one already in the project.

use std::path::Path;

/// Gives the path with ` (2)` added before the extension, or ` (3)` and so on, whichever does not
/// exist yet inside the files folder. `Harry Potter/Chapter 1.txt` becomes
/// `Harry Potter/Chapter 1 (2).txt`. Only the file name changes, never its folder. The check is
/// against the real disk, so letter case is handled the way the file system handles it.
///
/// Used by: `import_classified_file`
pub fn find_free_relative_path(files_folder: &Path, relative_path: &str) -> String {
    let (folder_prefix, file_name) = match relative_path.rsplit_once('/') {
        Some((folder, name)) => (format!("{folder}/"), name),
        None => (String::new(), relative_path),
    };
    let (stem, extension) = match file_name.rsplit_once('.') {
        Some((stem, extension)) => (stem, format!(".{extension}")),
        None => (file_name, String::new()),
    };
    let mut number = 2;
    loop {
        let candidate = format!("{folder_prefix}{stem} ({number}){extension}");
        if !files_folder.join(&candidate).exists() {
            return candidate;
        }
        number += 1;
    }
}