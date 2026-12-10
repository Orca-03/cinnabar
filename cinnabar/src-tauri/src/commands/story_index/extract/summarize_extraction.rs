use serde_json::Value;
use std::path::Path;

use super::extracted_entity::Extraction;
use super::link_traits_to_characters::link_traits_to_characters;
use super::split_extraction::split_extraction;
use super::update_entry::update_entry;
use crate::commands::story_index::output::merge_output_card::merge_output_card;
use crate::commands::story_index::output::output_storage::{read_output_file, write_output_file};

/// Runs as each file finishes extracting. Writes an entry per character with its traits, then adds
/// the characters to the batch's Output card. Running it again for a file replaces that file's lines.
pub fn summarize_extraction(
    project_folder: &Path,
    batch_id: &str,
    created_at: &str,
    file_path: &str,
    result: &Value,
) -> Result<(), String> {
    let extraction: Extraction = serde_json::from_value(result.clone()).map_err(|e| e.to_string())?;
    let characters = link_traits_to_characters(&split_extraction(&extraction.entities));
    let entries_folder = project_folder.join(".cinnabar").join("entries");
    let mut card_characters = Vec::new();
    for character in &characters {
        let status = update_entry(&entries_folder, character, file_path)?;
        card_characters.push((character.name.clone(), status));
    }
    let card = merge_output_card(
        read_output_file(project_folder, batch_id),
        batch_id,
        created_at,
        &format!("{batch_id}:{file_path}"),
        &card_characters,
    );
    write_output_file(project_folder, &card)
}