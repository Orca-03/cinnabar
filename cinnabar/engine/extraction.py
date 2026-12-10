import json
import os
from pathlib import Path

# Persist HuggingFace model weights locally so they aren't re-downloaded on every run.
# Must be set BEFORE importing gliner/booknlp so huggingface_hub picks it up.
HF_CACHE_DIR = Path(__file__).resolve().parent.parent / ".hf_cache"
HF_CACHE_DIR.mkdir(parents=True, exist_ok=True)
os.environ["HF_HOME"] = str(HF_CACHE_DIR)
os.environ["HF_HUB_CACHE"] = str(HF_CACHE_DIR)
os.environ["TRANSFORMERS_CACHE"] = str(HF_CACHE_DIR)
os.environ["TOKENIZERS_PARALLELISM"] = "false"

from booknlp.booknlp import BookNLP
from gliner import GLiNER

from engine.parse_booknlp import (
    read_tsv_file,
    parse_tokens,
    parse_characters,
    parse_mentions,
    parse_quotes,
)


ENGINE_VERSION = "1.0"


def read_input_text(file_path: Path) -> str:
    """Read text content from an input file."""
    with open(file_path, mode="r", encoding="utf-8") as f:
        return f.read()


def run_booknlp(input_file: Path, output_dir: Path, book_id: str) -> dict:
    """Run BookNLP pipeline and parse its output files."""
    params = {
        "pipeline": "entity,quote,supersense,event,coref",
        "model": "small",
    }
    booknlp = BookNLP("en", params)
    booknlp.process(str(input_file), str(output_dir), book_id)

    tokens_path = output_dir / f"{book_id}.tokens"
    entities_path = output_dir / f"{book_id}.entities"
    quotes_path = output_dir / f"{book_id}.quotes"
    book_path = output_dir / f"{book_id}.book"

    token_rows = read_tsv_file(tokens_path)
    token_map = parse_tokens(token_rows)

    entity_rows = read_tsv_file(entities_path)
    mentions = parse_mentions(entity_rows, token_map)

    quote_rows = read_tsv_file(quotes_path)
    quotes = parse_quotes(quote_rows, token_map)

    with open(book_path, mode="r", encoding="utf-8") as f:
        book_data = json.load(f)
    characters = parse_characters(book_data)

    return {
        "characters": characters,
        "mentions": mentions,
        "quotes": quotes,
    }


def run_gliner(text: str) -> list:
    """Run GLiNER extraction for appearance and personality labels only."""
    model = GLiNER.from_pretrained("gliner-community/gliner_medium-v2.5")
    labels = ["physical appearance", "personality trait"]
    entities = model.predict_entities(text, labels, threshold=0.30)
    return entities


def build_entities(booknlp_results: dict, gliner_results: list) -> list:
    """Combine BookNLP characters/mentions/quotes and GLiNER entities into a unified entities list."""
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
        entities.append({
            "label": char.get("category", "PER"),
            "text": char.get("canonical_name", ""),
            "source": "booknlp_character",
            "start": span["start"],
            "end": span["end"],
        })

    for mention in booknlp_results.get("mentions", []):
        entities.append({
            "label": mention.get("category", ""),
            "text": mention.get("mention_text", ""),
            "source": "booknlp_mention",
            "start": mention.get("start_char"),
            "end": mention.get("end_char"),
        })

    for quote in booknlp_results.get("quotes", []):
        entities.append({
            "label": "QUOTE",
            "text": quote.get("quote_text", ""),
            "source": "booknlp_quote",
            "start": quote.get("start_char"),
            "end": quote.get("end_char"),
        })

    for entity in gliner_results:
        entities.append({
            "label": entity.get("label", ""),
            "text": entity.get("text", ""),
            "source": "gliner",
            "start": entity.get("start"),
            "end": entity.get("end"),
            "confidence": entity.get("score"),
        })

    return entities


def build_metadata(input_file: Path) -> dict:
    """Build metadata describing the source file and engine version."""
    return {
        "source_file": input_file.name,
        "engine_version": ENGINE_VERSION,
    }


def write_json(data: dict, output_path: Path) -> None:
    """Serialize data to a JSON file."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, mode="w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)


def cleanup_booknlp_output(output_dir: Path, book_id: str) -> None:
    """Delete BookNLP output files after data has been written to JSON."""
    extensions = (
        ".tokens",
        ".entities",
        ".quotes",
        ".book",
        ".book.html",
        ".supersense",
    )
    for ext in extensions:
        file_path = output_dir / f"{book_id}{ext}"
        if file_path.exists():
            file_path.unlink()


def extract(input_file: Path, output_dir: Path, book_id: str, output_file: Path) -> None:
    """Orchestrate the full extraction pipeline and write metadata + entities to JSON."""
    text = read_input_text(input_file)
    booknlp_results = run_booknlp(input_file, output_dir, book_id)
    gliner_results = run_gliner(text)

    entities = build_entities(booknlp_results, gliner_results)
    metadata = build_metadata(input_file)

    result = {
        "metadata": metadata,
        "entities": entities,
    }

    write_json(result, output_file)
    cleanup_booknlp_output(output_dir, book_id)


def main():
    base_dir = Path(__file__).resolve().parent.parent
    input_file = base_dir / "engine" / "tests" / "test_files" / "test_extraction.txt"
    output_dir = base_dir / "engine" / "tests" / "test_extraction_output"
    output_file = output_dir / "extraction_results.json"

    book_id = "test_extraction"

    extract(input_file, output_dir, book_id, output_file)


if __name__ == "__main__":
    main()
