use serde::Deserialize;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Deserialize)]
struct ExtractionData {
    #[serde(default)]
    metadata: Metadata,
    #[serde(default)]
    entities: Vec<Entity>,
}

#[derive(Deserialize, Default)]
struct Metadata {
    #[serde(default)]
    source_file: String,
}

#[derive(Deserialize)]
struct Entity {
    source: Option<String>,
    text: Option<String>,
    start: Option<serde_json::Value>,
    end: Option<serde_json::Value>,
}

fn read_extraction_json(file_path: &Path) -> Result<ExtractionData, Box<dyn std::error::Error>> {
    let content = fs::read_to_string(file_path)?;
    let data = serde_json::from_str(&content)?;
    Ok(data)
}

fn get_characters(data: &ExtractionData) -> Vec<&Entity> {
    data.entities
        .iter()
        .filter(|entity| entity.source.as_deref() == Some("booknlp_character"))
        .collect()
}

fn character_file_exists(output_dir: &Path, canonical_name: &str) -> bool {
    output_dir.join(format!("{canonical_name}.md")).exists()
}

fn write_character_file(
    output_dir: &Path,
    canonical_name: &str,
    source_file: &str,
    start: Option<&serde_json::Value>,
    end: Option<&serde_json::Value>,
) -> std::io::Result<()> {
    let file_path = output_dir.join(format!("{canonical_name}.md"));
    let start_str = start.map(|v| v.to_string()).unwrap_or_default();
    let end_str = end.map(|v| v.to_string()).unwrap_or_default();
    let content = format!(
        "# {canonical_name}\n\n## Mentions\n\n{source_file}: {start_str}-{end_str}\n"
    );
    fs::write(file_path, content)
}

pub fn summarize(input_file: &Path, output_dir: &Path) -> Result<(), Box<dyn std::error::Error>> {
    let data = read_extraction_json(input_file)?;
    let source_file = &data.metadata.source_file;

    for character in get_characters(&data) {
        let canonical_name = character.text.as_deref().unwrap_or("").trim();
        if canonical_name.is_empty() || character_file_exists(output_dir, canonical_name) {
            continue;
        }
        write_character_file(
            output_dir,
            canonical_name,
            source_file,
            character.start.as_ref(),
            character.end.as_ref(),
        )?;
    }

    Ok(())
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let manifest_dir = PathBuf::from(env!("CARGO_MANIFEST_DIR"));
    let base_dir = manifest_dir.parent().unwrap_or(&manifest_dir);
    let input_file = base_dir
        .join("engine")
        .join("tests")
        .join("test_extraction_output")
        .join("extraction_results.json");
    let output_dir = base_dir
        .join("engine")
        .join("tests")
        .join("test_extraction_output");

    summarize(&input_file, &output_dir)
}
