use std::fs;
use std::path::Path;

#[tauri::command]
pub async fn list_entry_files(project_path: String) -> Result<Vec<String>, String> {
    let trimmed = project_path.trim();
    if trimmed.is_empty() {
        return Err("Project path cannot be empty.".to_string());
    }

    let project_dir = Path::new(trimmed);
    if !project_dir.exists() || !project_dir.is_dir() {
        return Err(format!("Project folder does not exist: {trimmed}"));
    }

    let entries_dir = project_dir.join(".cinnabar").join("entries");
    if !entries_dir.exists() {
        return Ok(Vec::new());
    }

    let read_dir = fs::read_dir(&entries_dir)
        .map_err(|e| format!("Failed to read entries directory: {e}"))?;

    let mut names = Vec::new();
    for entry in read_dir {
        let entry = entry.map_err(|e| format!("Failed to inspect directory entry: {e}"))?;
        let path = entry.path();
        if !path.is_file() {
            continue;
        }
        let is_md = path
            .extension()
            .and_then(|ext| ext.to_str())
            .map(|ext| ext.eq_ignore_ascii_case("md"))
            .unwrap_or(false);
        if !is_md {
            continue;
        }
        if let Some(stem) = path.file_stem().and_then(|s| s.to_str()) {
            names.push(stem.to_string());
        }
    }

    names.sort_by_key(|a| a.to_lowercase());
    Ok(names)
}