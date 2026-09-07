import csv
import json


# ==========================================
# 1. PURE PARSER FUNCTIONS (Unit Testable)
# ==========================================


def parse_tokens(
    rows: list[dict[str, str]],
) -> tuple[dict[int, dict[str, int]], list[dict]]:
    """Parses raw BookNLP .tokens rows.

    Returns:
        - token_map: Lookups for character offsets by token_id
        - tokens: Structured token dictionaries (without document_id)
    """
    token_map = {}
    tokens = []

    for row in rows:
        token_id = int(row["token_ID_within_document"])
        start_char = int(row["byte_onset"])
        end_char = int(row["byte_offset"])

        # Offset lookup map for mentions & quotes
        token_map[token_id] = {
            "start_char": start_char,
            "end_char": end_char,
        }

        raw_supersense = row.get("supersense", "").strip()

        tokens.append({
            "sentence_id": int(row.get("sentence_ID", 0)),
            "token_index": token_id,
            "word": row.get("word", ""),
            "lemma": row.get("lemma", ""),
            "pos_tag": row.get("POS_tag", ""),
            "supersense": raw_supersense if raw_supersense else None,
            "start_char": start_char,
            "end_char": end_char,
        })

    return token_map, tokens


def parse_characters(book_json: dict) -> list[dict]:
    """Parses character profiles from .book JSON payload."""
    characters = []

    for char in book_json.get("characters", []):
        proper_names = [
            m["n"] for m in char.get("mentions", {}).get("proper", [])
        ]
        canonical_name = (
            proper_names[0] if proper_names else f"Character_{char['id']}"
        )

        characters.append({
            "coref_id": char["id"],
            "canonical_name": canonical_name,
            "category": "PER",
            "gender_argmax": char.get("g", {}).get("argmax"),
        })

    return characters


def parse_mentions(
    rows: list[dict[str, str]], token_map: dict[int, dict[str, int]]
) -> list[dict]:
    """Parses .entities rows into positional entity mentions."""
    mentions = []

    for row in rows:
        start_tok = int(row["start_token"])
        end_tok = int(row["end_token"])

        mentions.append({
            "coref_id": int(row["COREF"]),
            "category": row["cat"],
            "mention_text": row["text"],
            "start_char": token_map[start_tok]["start_char"],
            "end_char": token_map[end_tok]["end_char"],
        })

    return mentions


def parse_quotes(
    rows: list[dict[str, str]], token_map: dict[int, dict[str, int]]
) -> list[dict]:
    """Parses .quotes rows into spoken dialogue entries."""
    quotes = []

    for row in rows:
        q_start = int(row["quote_start"])
        q_end = int(row["quote_end"])

        quotes.append({
            "coref_id": int(row["char_id"]),
            "quote_text": row["quote"],
            "start_char": token_map[q_start]["start_char"],
            "end_char": token_map[q_end]["end_char"],
        })

    return quotes


# ==========================================
# 2. FILE I/O HELPERS
# ==========================================


def read_tsv_file(file_path) -> list[dict[str, str]]:
    """Helper to parse a TSV file into a list of dictionaries."""
    with open(file_path, mode="r", encoding="utf-8") as f:
        reader = csv.DictReader(f, delimiter="\t")
        return list(reader)