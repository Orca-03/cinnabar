use std::fs;
use std::path::Path;

use super::link_traits_to_characters::{CharacterEntry, TraitLine};
use super::replace_section_lines::replace_section_lines;
use crate::commands::story_index::output::output_card::EntityStatus;

const SOURCES: &str = "Sources";
const APPEARANCE: &str = "Appearance";
const PERSONALITY: &str = "Personality";

fn number_text(value: Option<u64>) -> String {
    value.map_or("?".to_string(), |number| number.to_string())
}

/// `Test.txt: 36-47`, or `Test.txt: 202-216 hawk-like nose` when there is text.
fn format_line(file_path: &str, start: Option<u64>, end: Option<u64>, text: Option<&str>) -> String {
    let range = format!("{}-{}", number_text(start), number_text(end));
    match text {
        Some(text) => format!("{file_path}: {range} {text}"),
        None => format!("{file_path}: {range}"),
    }
}

fn trait_lines(file_path: &str, traits: &[TraitLine]) -> Vec<String> {
    traits
        .iter()
        .map(|item| format_line(file_path, item.start, item.end, Some(&item.text)))
        .collect()
}

/// Rebuilds this file's lines in the three sections of an entry's text.
fn apply_file_lines(text: &str, character: &CharacterEntry, file_path: &str) -> String {
    let sources = vec![format_line(file_path, character.start, character.end, None)];
    let text = replace_section_lines(text, SOURCES, file_path, &sources);
    let text = replace_section_lines(&text, APPEARANCE, file_path, &trait_lines(file_path, &character.appearance));
    replace_section_lines(&text, PERSONALITY, file_path, &trait_lines(file_path, &character.personality))
}

/// Creates `<name>.md` (New), or replaces this file's lines in the existing entry (Updated).
pub fn update_entry(
    entries_folder: &Path,
    character: &CharacterEntry,
    file_path: &str,
) -> Result<EntityStatus, String> {
    let entry_path = entries_folder.join(format!("{}.md", character.name));
    if entry_path.exists() {
        let text = fs::read_to_string(&entry_path).map_err(|e| e.to_string())?;
        fs::write(&entry_path, apply_file_lines(&text, character, file_path)).map_err(|e| e.to_string())?;
        return Ok(EntityStatus::Updated);
    }
    fs::create_dir_all(entries_folder).map_err(|e| e.to_string())?;
    let text = apply_file_lines(&format!("# {}\n", character.name), character, file_path);
    fs::write(&entry_path, text).map_err(|e| e.to_string())?;
    Ok(EntityStatus::New)
}