use tauri::AppHandle;
use std::path::PathBuf;
use serde::Serialize;

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ProjectData {
    pub path: String,
    pub name: String,
    pub last_modified: Option<u64>,
    pub readable: bool,
}

#[tauri::command]
pub async fn list_projects(app: AppHandle) -> Result<Vec<ProjectData>, String> {
    let parent = super::projects_root(&app)?;
    if !parent.exists() {
        return Ok(Vec::new());
    }

    let mut projects = Vec::new();
    for entry in std::fs::read_dir(&parent).map_err(|e| e.to_string())? {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if !path.is_dir() {
            continue;
        }
        let settings = path.join(".cinnabar").join("project-settings.json");
        if !settings.exists() {
            continue;
        }
        let name = path
            .file_name()
            .map(|n| n.to_string_lossy().into_owned())
            .unwrap_or_default();
        let readable = std::fs::read_to_string(&settings)
            .ok()
            .and_then(|content| serde_json::from_str::<serde_json::Value>(&content).ok())
            .and_then(|value| value.get("schemaVersion").cloned())
            .is_some();
        let last_modified = std::fs::metadata(&path)
            .ok()
            .and_then(|m| m.modified().ok())
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .map(|d| d.as_millis() as u64);

        projects.push(ProjectData {
            path: path.to_string_lossy().into_owned(),
            name,
            last_modified,
            readable,
        });
    }

    projects.sort_by(|a, b| a.name.to_lowercase().cmp(&b.name.to_lowercase()));
    Ok(projects)
}
