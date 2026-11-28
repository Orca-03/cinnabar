//! The data shapes that `plan_import` sends back to the frontend.
//!
//! Every struct is converted to JSON with camelCase field names. The frontend has a TypeScript type
//! of the same shape (added in step E4), so a change here needs the same change there.

use serde::{Deserialize,Serialize};
use std::fs;
use std::path::Path;
use std::time::UNIX_EPOCH;

/// The size and modified time of a file, shown to the user when two files conflict so they can
/// tell which one is newer or larger.
#[derive(Deserialize, Serialize, Clone, Default, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct FileSizeAndTime {
    /// The file's size in bytes. Zero if the size could not be read.
    pub size_in_bytes: u64,
    /// When the file was last modified, in milliseconds since 1 January 1970 (UTC), or `None` if the
    /// system could not say.
    pub modified_at_unix_ms: Option<u64>,
}

impl FileSizeAndTime {
    /// Reads the size and modified time of a file.
    ///
    /// The numbers are only shown to the user, so a failure to read them gives zero and `None` instead
    /// of an error. The file may still be imported.
    ///
    /// # Arguments
    /// * `path` - The file to describe.
    ///
    /// # Returns
    /// The file's size in bytes and its modified time in milliseconds since 1970.
    ///
    /// Used by: `classify_import_file`
    pub fn read_from(path: &Path) -> Self {
        let Ok(metadata) = fs::metadata(path) else {
            return FileSizeAndTime::default();
        };
        let modified_at_unix_ms = metadata
            .modified()
            .ok()
            .and_then(|time| time.duration_since(UNIX_EPOCH).ok())
            .map(|duration| duration.as_millis() as u64);
        FileSizeAndTime { size_in_bytes: metadata.len(), modified_at_unix_ms }
    }
}

// Might need to rename the enum properties to differentiate from ImportContext
/// What an import would do with one file.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub enum ImportContextResult {
    /// The file's path and content are both new to the project. It would be copied in.
    NewFile,
    /// The same content is already in the project, in a saved version or earlier in this drop, or the
    /// file at this path is identical. It would be skipped. `skip_reason` says where the copy is.
    AlreadyInProject,
    /// A different file already sits at the same path inside the project. The user must choose to
    /// replace it or keep both. `existing_file` describes the file that is already there.
    PathConflict,
    /// The file cannot be imported (unsupported type, unreadable, or already inside the project).
    /// It would be skipped. `skip_reason` says why.
    NotImportable,
}

/// One dropped file and what an import would do with it.
#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClassifiedImportFile {
    /// The file's absolute path where the user dropped it from, exactly as the system gave it.
    pub source_path: String,
    /// Where the file would sit inside the project's `files` folder. A dropped folder keeps its own
    /// name at the start (`Harry Potter/Chapter 1.txt`), and a single dropped file is just its name.
    /// Always uses `/` as the separator, even on Windows.
    pub relative_path_in_files: String,
    /// State of the file NewFile, AlreadyInProject, PathConflict.
    pub context_result: ImportContextResult,
    /// Why the file is skipped. `Some` for `AlreadyInProject` and `NotImportable`, `None` otherwise.
    pub skip_reason: Option<String>,
    /// Size and modified time of the dropped file.
    pub incoming_file: FileSizeAndTime,
    /// Size and modified time of the file already at the destination. `Some` only for `PathConflict`.
    pub existing_file: Option<FileSizeAndTime>,
}