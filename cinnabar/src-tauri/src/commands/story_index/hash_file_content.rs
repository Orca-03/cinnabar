//! Fingerprints file content.
//!
//! The same bytes always give the same fingerprint, and any change to the bytes gives a different
//! one. Cinnabar uses it to spot duplicates and to name saved versions of a file.

use sha2::{Digest, Sha256};
use std::fs::File;
use std::io::Read;
use std::path::Path;

/// Computes the SHA-256 fingerprint of a file's bytes.
///
/// The file is read in chunks while it is hashed, so a large file (a big pdf, for example) is never
/// loaded into memory all at once. Only the bytes count: the file's name, folder and dates do not
/// affect the result.
///
/// # Arguments
/// * `path` - The file to fingerprint.
///
/// # Returns
/// 64 lowercase hexadecimal characters.
///
/// # Errors
/// The system's error text if the file cannot be opened or read, for example because another
/// program has locked it.
///
/// Used by: `classify_dropped_file`
pub fn hash_file_content(path: &Path) -> Result<String, String> {
    let mut file = File::open(path).map_err(|e| e.to_string())?;
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 8192];
    loop {
        let read = file.read(&mut buffer).map_err(|e| e.to_string())?;
        if read == 0 {
            break;
        }
        hasher.update(&buffer[..read]);
    }
    let digest = hasher.finalize();
    let hex = digest.iter().map(|byte| format!("{byte:02x}")).collect::<String>();
    Ok(hex)
}