//! Moves a file or folder to the Recycle Bin.

use std::path::Path;

/// Moves a file or folder, with everything in it, to the Recycle Bin so it can be restored by hand.
///
/// Used by: `delete_project`, `execute_import`
pub fn move_to_recycle_bin(path: &Path) -> Result<(), String> {
    trash::delete(path).map_err(|e| e.to_string())
}