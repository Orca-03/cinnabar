//! The data shapes of an import batch (`.cinnabar/batches/<id>.json`).
//!
//! Written to disk and sent to the frontend as JSON with camelCase names, so a change here needs
//! the same change in the frontend's TypeScript types.

use serde::{Deserialize, Serialize};

use crate::commands::story_index::import::import_files::classified_import_file::FileSizeAndTime;

/// Where one file in a batch is in its life. A batch has no status of its own. It is open while
/// every file is still `Staged` or `Skipped` (see `ImportBatch::is_active`).
#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
#[allow(dead_code)]
pub enum FileStagingState {
    /// Copied into the project, waiting for extraction.
    Staged,
    /// Extraction is running on it. Not used until the Extract step exists.
    Extracting,
    /// Extraction finished. Not used until the Extract step exists.
    Extracted,
    /// Found but not imported. `skip_reason` says why.
    Skipped,
}

// This has the same fields as Classified Import File with the exception of the size and time.
// This still feels redundant
// Is this used before or after file is classified? seems like the later.
// ClassifiedImportFile:
// source path
// relative path
// context_result
// skip reason: optional
// incoming file: file size and time
// existing file: file size and time (for time conflicts)
/// One file in a batch, copied in or skipped.
#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct BatchFile {
    /// Where the file was imported from. Only a hint, since the original can move.
    pub source_path: String,
    /// Where the copy sits inside the project's `files` folder, with `/` separators. After a Keep
    /// both this is the numbered name. For a skipped file it is where the file would have gone.
    pub path: String,
    pub stage: FileStagingState,
    /// Why the file was skipped. `Some` only when `stage` is `Skipped`.
    pub skip_reason: Option<String>,
    /// Size and modified time of the copy right after it was made (of the original, for a skipped
    /// file). A copy whose size or time no longer matches has been edited.
    pub size_and_time: FileSizeAndTime,
}

/// The files imported together, before extraction runs.
#[derive(Serialize, Deserialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct ImportBatch {
    pub schema_version: u32,
    /// Taken from the creation time, like `20260912-141503`. Also the file name.
    pub id: String,
    /// Local time of creation, like `2026-09-12T14:15:03`. Sorts correctly as text.
    pub created_at: String,
    pub files: Vec<BatchFile>,
    /// Whether this batch is active (open for adding files). True when no file is extracting or extracted.
    pub active: bool,
}

impl ImportBatch {
    /// Tells whether this batch is active (open for adding files).
    /// True when the `active` field is set, which should be kept in sync with file stages.
    pub fn is_active(&self) -> bool {
        self.active
    }
}