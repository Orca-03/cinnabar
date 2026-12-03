use serde::Deserialize;
use serde_json::Value;
use std::path::Path;

use super::update_entry::update_entry;
use crate::commands::story_index::output::merge_output_card::merge_output_card;
use crate::commands::story_index::output::output_storage::{read_output_file, write_output_file};

#[derive(Deserialize)]
struct Extraction {
    #[serde(default)]
    entities: Vec<ExtractedEntity>,
}

#[derive(Deserialize)]
struct ExtractedEntity {
    source: Option<String>,
    text: Option<String>,
    start: Option<u64>,
    end: Option<u64>,
}

/// Writes one entry per character in the result, then adds those characters to the batch's Output
/// card. Running it again for the same file replaces that file's lines, so nothing is duplicated.
pub fn summarize_extraction(
    project_folder: &Path,
    batch_id: &str,
    created_at: &str,
    file_path: &str,
    result: &Value,
) -> Result<(), String> {
    let extraction: Extraction = serde_json::from_value(result.clone()).map_err(|e| e.to_string())?;
    let entries_folder = project_folder.join(".cinnabar").join("entries");
    let mut characters = Vec::new();
    for entity in extraction
        .entities
        .iter()
        .filter(|entity| entity.source.as_deref() == Some("booknlp_character"))
    {
        let name = entity.text.as_deref().unwrap_or("").trim();
        if name.is_empty() {
            continue;
        }
        let status = update_entry(&entries_folder, name, file_path, entity.start, entity.end)?;
        characters.push((name.to_string(), status));
    }
    let card = merge_output_card(
        read_output_file(project_folder, batch_id),
        batch_id,
        created_at,
        &format!("{batch_id}:{file_path}"),
        &characters,
    );
    write_output_file(project_folder, &card)
}