use std::fs;
use std::path::Path;

use super::replace_source_lines::replace_source_lines;
use crate::commands::story_index::output::output_card::EntityStatus;

fn number_text(value: Option<u64>) -> String {
    value.map_or("?".to_string(), |number| number.to_string())
}

/// `Test Folder/Test.txt: 36-47`
fn format_source_line(file_path: &str, start: Option<u64>, end: Option<u64>) -> String {
    format!("{file_path}: {}-{}", number_text(start), number_text(end))
}

/// Creates `<name>.md` with one source line (New), or replaces this file's line in the existing
/// entry (Updated).
pub fn update_entry(
    entries_folder: &Path,
    name: &str,
    file_path: &str,
    start: Option<u64>,
    end: Option<u64>,
) -> Result<EntityStatus, String> {
    let entry_path = entries_folder.join(format!("{name}.md"));
    let line = format_source_line(file_path, start, end);
    if entry_path.exists() {
        let text = fs::read_to_string(&entry_path).map_err(|e| e.to_string())?;
        fs::write(&entry_path, replace_source_lines(&text, file_path, &line)).map_err(|e| e.to_string())?;
        return Ok(EntityStatus::Updated);
    }
    fs::create_dir_all(entries_folder).map_err(|e| e.to_string())?;
    fs::write(&entry_path, format!("# {name}\n\n## Sources\n\n{line}\n")).map_err(|e| e.to_string())?;
    Ok(EntityStatus::New)
}