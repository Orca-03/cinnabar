//! Reads the project's record of every version of every file (`.cinnabar/file-version-index.json`).
//!
//! In step E1 this file only reads the record. The functions that write it arrive with step E3.
//!
//! The record has this shape, with one entry per file path and one item per saved version:
//!
//! ```text
//! {
//!   "schemaVersion": 1,
//!   "files": {
//!     "Harry Potter/Chapter 1.txt": { "versions": [ { "hash": "a1b2..." }, { "hash": "c3d4..." } ] }
//!   }
//! }
//! ```

use serde_json::Value;
use std::collections::HashMap;
use std::fs;
use std::path::Path;

/// Collects the fingerprint of every version of every file the project has recorded.
///
/// The result answers "is this exact content already in the project?" for a file that is about to be
/// imported. Old versions count too, so re-dropping a file that was once replaced is still
/// recognised as already in the project.
///
/// This function never fails. A missing file, unreadable text, damaged JSON, or an old record whose
/// `files` is a list instead of an object all give an empty result, so a damaged record can never
/// block planning an import.
///
/// # Arguments
/// * `project_folder` - The project folder.
///
/// # Returns
/// A map from each fingerprint to the path of the first file it was recorded for. When the same
/// content is recorded for several paths, the first one found is kept.
///
/// Used by: `plan_files_to_import`
pub fn read_recorded_content_hashes(project_folder: &Path) -> HashMap<String, String> {
    let mut recorded_hashes = HashMap::new();
    let index_path = project_folder.join(".cinnabar").join("file-version-index.json");
    let Ok(text) = fs::read_to_string(index_path) else {
        return recorded_hashes;
    };
    let Ok(index) = serde_json::from_str::<Value>(&text) else {
        return recorded_hashes;
    };
    let Some(files) = index.get("files").and_then(Value::as_object) else {
        return recorded_hashes;
    };
    for (file_path, file_entry) in files {
        let versions = file_entry.get("versions").and_then(Value::as_array);
        for version in versions.into_iter().flatten() {
            if let Some(hash) = version.get("hash").and_then(Value::as_str) {
                recorded_hashes
                    .entry(hash.to_string())
                    .or_insert_with(|| file_path.clone());
            }
        }
    }
    recorded_hashes
}