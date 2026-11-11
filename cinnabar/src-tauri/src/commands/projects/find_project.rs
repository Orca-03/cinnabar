use tauri::AppHandle;
use std::path::PathBuf;

#[tauri::command]
pub async fn find_project(app: AppHandle, project_name: String) -> Result<PathBuf, String> {
    // Use the shared projects_root helper from mod.rs via super::
    let parent = super::projects_root(&app)?;
    
    // Construct path to the specific project's metadata project.json
    let project_json_path = parent
        .join(project_name)
        .join(".cinnabar")
        .join("project-settings.json");

    if project_json_path.exists() {
        Ok(project_json_path)
    } else {
        Err("Project metadata file not found".to_string())
    }
}