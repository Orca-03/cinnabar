"""Batch extraction helpers: read batch JSON, run BookNLP/GLiNER per file,
and produce dated extract JSON files.
"""

import json
from datetime import datetime
from pathlib import Path
from typing import List

from engine.extraction import (
    read_input_text,
    run_booknlp,
    build_metadata,
    write_json,
)
from engine.parse_booknlp import (
    read_tsv_file,
    parse_tokens,
    parse_characters,
    parse_mentions,
    parse_quotes,
)


def get_batch_file_paths(batch_json_path: str, project_folder: str) -> List[str]:
    """Read a batch JSON file and return a list of source file paths.

    The batch JSON is expected to have the structure defined in
    `cinnabar/src-tauri/src/commands/story_index/import/batch/batch_record.rs`
    (ImportBatch with Vec<BatchFile>). Each BatchFile has a `source_path`
    field pointing to where the file was originally dropped from.
    """
    batch_path = Path(batch_json_path)
    project_dir = Path(project_folder)

    if not batch_path.exists():
        return []

    with open(batch_path, mode="r", encoding="utf-8") as f:
        batch_data = json.load(f)

    batch = batch_data  # ImportBatch deserialized
    source_paths: List[str] = []
    for bf in batch.get("files", []):
        src = bf.get("source_path", "")
        if src:
            source_paths.append(src)
    return source_paths


def _run_booknlp_parsed(input_file: Path, output_dir: Path, book_id: str) -> dict:
    """Run BookNLP and parse its TSV/JSON outputs into a unified dict."""
    run_booknlp(input_file, output_dir, book_id)

    token_rows = read_tsv_file(output_dir / f"{book_id}.tokens")
    token_map = parse_tokens(token_rows) if token_rows else {}

    entity_rows = read_tsv_file(output_dir / f"{book_id}.entities")
    mentions = parse_mentions(entity_rows, token_map) if entity_rows else []

    quote_rows = read_tsv_file(output_dir / f"{book_id}.quotes")
    quotes = parse_quotes(quote_rows, token_map) if quote_rows else []

    book_path = output_dir / f"{book_id}.book"
    characters: List = []
    if book_path.exists():
        with open(book_path, mode="r", encoding="utf-8") as f:
            book_data = json.load(f)
        characters = parse_characters(book_data)

    return {
        "characters": characters,
        "mentions": mentions,
        "quotes": quotes,
    }


def run_gliner(text: str) -> list:
    """Run GLiNER extraction for appearance and personality labels only.

    Mirrors the logic in extraction.run_gliner.
    """
    from gliner import GLiNER

    model = GLiNER.from_pretrained("gliner-community/gliner_medium-v2.5")
    labels = ["physical appearance", "personality trait"]
    entities = model.predict_entities(text, labels, threshold=0.30)
    return entities


def build_entities(booknlp_results: dict, gliner_results: list) -> list:
    """Combine BookNLP characters/mentions/quotes and GLiNER entities into a unified entities list.

    Mirrors the logic in extraction.build_entities.
    """
    entities = []

    # Map each character coref_id to the span of its first mention, if available.
    mention_spans = {}
    for mention in booknlp_results.get("mentions", []):
        coref_id = mention.get("coref_id")
        if coref_id is not None and coref_id not in mention_spans:
            mention_spans[coref_id] = {
                "start": mention.get("start_char"),
                "end": mention.get("end_char"),
            }

    for char in booknlp_results.get("characters", []):
        coref_id = char.get("coref_id")
        span = mention_spans.get(coref_id, {"start": None, "end": None})
        entities.append(
            {
                "label": char.get("category", "PER"),
                "text": char.get("canonical_name", ""),
                "source": "booknlp_character",
                "start": span["start"],
                "end": span["end"],
            }
        )

    for mention in booknlp_results.get("mentions", []):
        entities.append(
            {
                "label": mention.get("category", ""),
                "text": mention.get("mention_text", ""),
                "source": "booknlp_mention",
                "start": mention.get("start_char"),
                "end": mention.get("end_char"),
            }
        )

    for quote in booknlp_results.get("quotes", []):
        entities.append(
            {
                "label": "QUOTE",
                "text": quote.get("quote_text", ""),
                "source": "booknlp_quote",
                "start": quote.get("start_char"),
                "end": quote.get("end_char"),
            }
        )

    for entity in gliner_results:
        entities.append(
            {
                "label": entity.get("label", ""),
                "text": entity.get("text", ""),
                "source": "gliner",
                "start": entity.get("start"),
                "end": entity.get("end"),
                "confidence": entity.get("score"),
            }
        )

    return entities


def extract_file_terms(file_path: str) -> dict:
    """Extract terms (entities) from a single file using BookNLP and GLiNER.

    Reads the file, runs the BookNLP and GLiNER pipelines, builds a unified
    entities list, and writes an output JSON file titled with the current date
    and the original file name.  The result dict contains the metadata and
    entities, plus the path of the written JSON file.

    The output JSON is saved as::

        <date>_<original_filename_without_ext>.json

    in the same directory as the input file (inside a sub-folder ``extracts``
    if it does not already exist).
    """
    p = Path(file_path)
    if not p.exists():
        return {"error": f"File not found: {file_path}"}

    text = read_input_text(p)

    # Run BookNLP on a temporary directory so we can read the results
    import tempfile

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp = Path(tmp_dir)
        booknlp_results = _run_booknlp_parsed(p, tmp, p.stem)

    gliner_results = run_gliner(text)

    entities = build_entities(booknlp_results, gliner_results)

    metadata = build_metadata(p)

    date_str = datetime.now().strftime("%Y-%m-%d")
    original_name = p.stem  # filename without extension
    output_dir = p.parent / "extracts"
    output_dir.mkdir(parents=True, exist_ok=True)
    output_filename = f"{date_str}_{original_name}.json"
    output_path = output_dir / output_filename

    write_json({"metadata": metadata, "entities": entities}, output_path)

    return {
        "source_file": p.name,
        "output_path": str(output_path),
        "metadata": metadata,
        "entities": entities,
    }


def extract_batch_contents(file_paths: List[str]) -> List[dict]:
    """Extract terms from a list of files.

    Returns a list of result dicts, one per input file, each containing
    ``source_file``, ``output_path``, ``metadata``, and ``entities``.
    """
    results: List[dict] = []
    for fp in file_paths:
        result = extract_file_terms(fp)
        results.append(result)
    return results


if __name__ == "__main__":
    import sys

    if len(sys.argv) < 3:
        print("Usage: python extract_terms.py <batch_json_path> <project_folder>")
        sys.exit(1)

    batch_json_path = sys.argv[1]
    project_folder = sys.argv[2]

    file_paths = get_batch_file_paths(batch_json_path, project_folder)
    results = extract_batch_contents(file_paths)

    # Print JSON to stdout for the Rust caller to capture
    print(json.dumps(results))
