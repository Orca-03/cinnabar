use std::fs;
use std::path::{Path, PathBuf};

use super::output_card::OutputBatch;

fn runs_folder(project_folder: &Path) -> PathBuf {
    project_folder.join(".cinnabar").join("runs")
}

pub fn read_output_file(project_folder: &Path, batch_id: &str) -> Option<OutputBatch> {
    let text = fs::read_to_string(runs_folder(project_folder).join(format!("{batch_id}.json"))).ok()?;
    serde_json::from_str(&text).ok()
}

/// Saves a card by writing a temporary file first, then renaming it.
pub fn write_output_file(project_folder: &Path, card: &OutputBatch) -> Result<(), String> {
    let folder = runs_folder(project_folder);
    fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    let path = folder.join(format!("{}.json", card.id));
    let temp_path = path.with_extension("json.tmp");
    let text = serde_json::to_string_pretty(card).map_err(|e| e.to_string())?;
    fs::write(&temp_path, text).map_err(|e| e.to_string())?;
    fs::rename(&temp_path, &path).map_err(|e| e.to_string())
}

/// Every readable card, newest first. A damaged file is skipped.
pub fn read_all_outputs(project_folder: &Path) -> Vec<OutputBatch> {
    let Ok(entries) = fs::read_dir(runs_folder(project_folder)) else {
        return Vec::new();
    };
    let mut cards: Vec<OutputBatch> = entries
        .filter_map(|entry| entry.ok())
        .map(|entry| entry.path())
        .filter(|path| path.extension().and_then(|e| e.to_str()) == Some("json"))
        .filter_map(|path| serde_json::from_str(&fs::read_to_string(path).ok()?).ok())
        .collect();
    cards.sort_by(|a, b| b.created_at.cmp(&a.created_at));
    cards
}