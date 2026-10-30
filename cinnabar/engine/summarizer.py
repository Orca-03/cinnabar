import json
from pathlib import Path


def read_extraction_json(file_path: Path) -> dict:
    """Read extraction results from a JSON file."""
    with open(file_path, mode="r", encoding="utf-8") as f:
        return json.load(f)


def get_characters(data: dict) -> list:
    """Return booknlp_character entities (canonical characters) from extraction data."""
    return [
        entity for entity in data.get("entities", [])
        if entity.get("source") == "booknlp_character"
    ]


# This wont' matter, 
# Change to API to tauri File system

def character_file_exists(output_dir: Path, canonical_name: str) -> bool:
    """Check whether a markdown file for the character already exists."""
    return (output_dir / f"{canonical_name}.md").exists()


def write_character_file(output_dir: Path, canonical_name: str, source_file: str, start, end) -> None:
    """Create a markdown file for a character with a mentions section."""
    file_path = output_dir / f"{canonical_name}.md"
    content = (
        f"# {canonical_name}\n\n"
        f"## Mentions\n\n"
        f"{source_file}: {start}-{end}\n"
    )
    with open(file_path, mode="w", encoding="utf-8") as f:
        f.write(content)


def summarize(input_file: Path, output_dir: Path) -> None:
    """Generate per-character markdown files from extraction results."""
    data = read_extraction_json(input_file)
    source_file = data.get("metadata", {}).get("source_file", "")
    for character in get_characters(data):
        canonical_name = character.get("text", "").strip()
        if not canonical_name:
            continue
        if character_file_exists(output_dir, canonical_name):
            continue
        write_character_file(
            output_dir,
            canonical_name,
            source_file,
            character.get("start"),
            character.get("end"),
        )


def main():
    base_dir = Path(__file__).resolve().parent.parent
    input_file = base_dir / "engine" / "tests" / "test_extraction_output" / "extraction_results.json"
    output_dir = base_dir / "engine" / "tests" / "test_extraction_output"
    summarize(input_file, output_dir)


if __name__ == "__main__":
    main() 