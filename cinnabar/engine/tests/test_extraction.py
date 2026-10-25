import json
import os
from pathlib import Path

from booknlp.booknlp import BookNLP
from gliner import GLiNER

from engine.parse_booknlp import (
    read_tsv_file,
    parse_tokens,
    parse_characters,
    parse_mentions,
    parse_quotes,
)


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
    
    #"tokens": token_map,
    
    return {
        "characters": characters,
        "mentions": mentions,
        "quotes": quotes,
    }


def run_gliner(text: str) -> list:
    """Run GLiNER extraction for appearance and personality labels only."""
    os.environ["TOKENIZERS_PARALLELISM"] = "false"
    model = GLiNER.from_pretrained("gliner-community/gliner_medium-v2.5")
    labels = ["physical appearance", "personality trait"]
    entities = model.predict_entities(text, labels, threshold=0.30)
    return entities


def combine_results(booknlp_results: dict, gliner_results: list) -> dict:
    """Merge BookNLP and GLiNER outputs into a single dictionary."""
    return {
        "booknlp": booknlp_results,
        "gliner": gliner_results,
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


def main():
    base_dir = Path(__file__).resolve().parent
    input_file = base_dir / "test_files" / "test_extraction.txt"
    output_dir = base_dir / "test_extraction_output"
    output_file = output_dir / "extraction_results.json"

    book_id = "test_extraction" 

    text = read_input_text(input_file)
    booknlp_results = run_booknlp(input_file, output_dir, book_id)

    gliner_results = run_gliner(text)

    combined = combine_results(booknlp_results, gliner_results)
    write_json(combined, output_file)

    cleanup_booknlp_output(output_dir, book_id)


if __name__ == "__main__":
    main()
