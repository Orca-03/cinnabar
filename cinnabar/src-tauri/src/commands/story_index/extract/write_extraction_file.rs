use serde_json::Value;
use std::fs;
use std::path::Path;

/// Saves one extraction in `.cinnabar/extractions`, replacing a file with the same name.
pub fn write_extraction_file(project_folder: &Path, file_name: &str, extraction: &Value) -> Result<(), String> {
    let folder = project_folder.join(".cinnabar").join("extractions");
    fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    let path = folder.join(file_name);
    let temp_path = path.with_extension("json.tmp");
    let text = serde_json::to_string_pretty(extraction).map_err(|e| e.to_string())?;
    fs::write(&temp_path, text).map_err(|e| e.to_string())?;
    fs::rename(&temp_path, &path).map_err(|e| e.to_string())
}