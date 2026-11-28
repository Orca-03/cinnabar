//! Copies one file into the project.

use std::fs::{self, File, OpenOptions};
use std::io;
use std::path::Path;

/// Copies a file to a destination that must not exist yet, creating any missing folders.
///
/// The destination is opened with "create new", so even if a file appears there between the check
/// and the copy, nothing is overwritten and an error comes back. If the copy fails halfway, the
/// partial file is removed.
///
/// # Errors
/// The system's error text, for example if the source is locked by another program or the
/// destination already exists.
///
/// Used by: `copy_and_record`
pub fn copy_file_into_project(source: &Path, destination: &Path) -> Result<(), String> {
    if let Some(parent) = destination.parent() {
        fs::create_dir_all(parent).map_err(|e| e.to_string())?;
    }
    let mut source_file = File::open(source).map_err(|e| e.to_string())?;
    let mut destination_file = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(destination)
        .map_err(|e| e.to_string())?;
    if let Err(error) = io::copy(&mut source_file, &mut destination_file) {
        drop(destination_file);
        let _ = fs::remove_file(destination);
        return Err(error.to_string());
    }
    Ok(())
}