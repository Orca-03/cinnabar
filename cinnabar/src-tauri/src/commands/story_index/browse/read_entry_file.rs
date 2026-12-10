use std::fs;
use std::path::{Component, Path};

fn validate_entry_name(entry_name: &str) -> Result<&str, String> {
    let name = entry_name.trim();
    if name.is_empty() {
        return Err("Entry name cannot be empty.".to_string());
    }
    let mut components = Path::new(name).components();
    match (components.next(), components.next()) {
        (Some(Component::Normal(_)), None) => Ok(name),
        _ => Err("Invalid entry name.".to_string()),
    }
}

#[tauri::command]
pub async fn read_entry_file(project_path: String, entry_name: String) -> Result<String, String> {
    let trimmed_project = project_path.trim();
    if trimmed_project.is_empty() {
        return Err("Project path cannot be empty.".to_string());
    }

    let project_dir = Path::new(trimmed_project);
    if !project_dir.exists() || !project_dir.is_dir() {
        return Err(format!("Project folder does not exist: {trimmed_project}"));
    }

    let safe_name = validate_entry_name(&entry_name)?;
    let target_path = project_dir
        .join(".cinnabar")
        .join("entries")
        .join(format!("{safe_name}.md"));

    fs::read_to_string(&target_path)
        .map_err(|e| format!("Failed to read entry '{safe_name}': {e}"))
}