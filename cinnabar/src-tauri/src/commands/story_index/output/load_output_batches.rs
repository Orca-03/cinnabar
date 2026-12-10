use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct OutputEntityData {
    pub id: String,
    pub names: Vec<String>,
    pub status: String,
    pub source_ids: Vec<String>,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct OutputGroupData {
    pub name: String,
    pub entities: Vec<OutputEntityData>,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct OutputBatchData {
    pub id: String,
    pub created_at: String,
    pub groups: Vec<OutputGroupData>,
}

#[tauri::command]
pub fn load_output_batches(project_path: String) -> Result<Vec<OutputBatchData>, String> {
    let summaries_dir = PathBuf::from(project_path).join("summaries");
    if !summaries_dir.exists() {
        return Ok(Vec::new());
    }

    let mut batches = Vec::new();
    let entries = fs::read_dir(&summaries_dir).map_err(|e| e.to_string())?;

    for entry in entries {
        let entry = entry.map_err(|e| e.to_string())?;
        let path = entry.path();
        if path.extension().and_then(|s| s.to_str()) == Some("json") {
            let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
            let batch: OutputBatchData =
                serde_json::from_str(&content).map_err(|e| format!("{}: {e}", path.display()))?;
            batches.push(batch);
        }
    }

    batches.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    Ok(batches)
}
