import csv
import json
import sqlite3
from pathlib import Path
from typing import TextIO

DB_DIR = Path(__file__).parent
DB_FILE = DB_DIR / "cinnabar.db"


# -------------------------------------------------------------------
# 1. Stream Readers
# -------------------------------------------------------------------

def read_tsv_stream(stream):
    # type: (TextIO) -> list[dict]
    """Reads a TSV stream into dictionaries with QUOTE_NONE protection."""
    return list(csv.DictReader(stream, delimiter="\t", quoting=csv.QUOTE_NONE))


def read_tsv_file(file_path):
    # type: (Path) -> list[dict]
    """Safely opens and reads a TSV file if it exists."""
    if not file_path.exists():
        return []
    with open(file_path, mode="r", encoding="utf-8") as f:
        return read_tsv_stream(f)


# -------------------------------------------------------------------
# 2. Parsers with Explicit Schema Mappings
# -------------------------------------------------------------------

# def parse_tokens(rows):
#     # type: (list[dict]) -> dict[int, dict[str, int]]
#     """
#     Maps BookNLP `.tokens` TSV rows to character offset spans.

#     Mapping:
#       token_ID_within_document -> token_id (key)
#       byte_onset                -> start_char
#       byte_offset               -> end_char
#     """
#     token_map = {}
#     for row in rows:
#         token_id_str = row.get("token_ID_within_document", "")
#         if not token_id_str.isdigit():
#             continue

#         token_id = int(token_id_str)
#         token_map[token_id] = {
#             "start_char": int(row["byte_onset"]),
#             "end_char": int(row["byte_offset"]),
#         }
#     return token_map

def parse_tokens(tokens_path: Path | str, document_id: str): 
    # -> tuple[dict[int, dict[str, int]], list[tuple[Any, ...]]]:
    """Parses BookNLP `.tokens` TSV rows to character offset spans and database records.

        Mapping:
            token_ID_within_document -> token_id (key) / token_index
            sentence_ID              -> sentence_id
            word                     -> word
            lemma                    -> lemma
            POS_tag                  -> pos_tag
            supersense               -> supersense
            byte_onset               -> start_char
            byte_offset              -> end_char
    """    


    token_map: dict[int, dict[str, int]] = {}
    db_rows: list[tuple[Any, ...]] = []

    with open(tokens_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f, delimiter="\t")

        for row in reader:
            token_id = int(row["token_ID_within_document"])
            start_char = int(row["byte_onset"])
            end_char = int(row["byte_offset"])

            # 1. Store in token_map for parse_mentions and parse_quotes
            token_map[token_id] = {
                "start_char": start_char,
                "end_char": end_char,
            }

            # 2. Extract supersense (default to None if empty/missing)
            raw_supersense = row.get("supersense", "").strip()
            supersense = raw_supersense if raw_supersense else None

            # 3. Build database row
            db_rows.append((
                document_id,
                int(row.get("sentence_ID", 0)),
                token_id,
                row.get("word", ""),
                row.get("lemma", ""),
                row.get("POS_tag", ""),
                supersense,
                start_char,
                end_char,
            ))

    return token_map, db_rows

def parse_characters(book_data):
    # type: (dict) -> list[dict]
    """
    Extracts character profiles from BookNLP `.book` JSON.

    Mapping -> `entities` Table:
      id                             -> coref_id
      mentions.proper[0].n           -> canonical_name (fallback: "Character_{id}")
      "PER"                          -> category
      g.argmax                       -> gender_argmax
    """
    characters = []
    for char in book_data.get("characters", []):
        proper_names = [m["n"] for m in char.get("mentions", {}).get("proper", [])]
        canonical_name = proper_names[0] if proper_names else f"Character_{char['id']}"

        characters.append({
            "coref_id": char["id"],
            "canonical_name": canonical_name,
            "category": "PER",
            "gender_argmax": char.get("g", {}).get("argmax"),
        })
    return characters


def parse_mentions(rows, token_map):
    # type: (list[dict], dict[int, dict[str, int]]) -> list[dict]
    """
    Transforms BookNLP `.entities` TSV rows into character-aligned entity mentions.

    Mapping -> `entity_mentions` Table:
      COREF                          -> coref_id
      cat                            -> category
      text                           -> mention_text
      token_map[start_token]         -> start_char
      token_map[end_token]           -> end_char
    """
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


def parse_quotes(rows, token_map):
    # type: (list[dict], dict[int, dict[str, int]]) -> list[dict]
    """
    Transforms BookNLP `.quotes` TSV rows into character-aligned dialogue quotes.

    Mapping -> `quotes` Table:
      char_id                        -> coref_id
      quote                          -> quote_text
      token_map[quote_start]         -> start_char
      token_map[quote_end]           -> end_char
    """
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




# -------------------------------------------------------------------
# 3. Database Operations
# -------------------------------------------------------------------

def upsert_entities(cursor, characters):
    # type: (sqlite3.Cursor, list[dict]) -> dict[int, int]
    """
    Inserts or updates entity records in SQLite.
    Returns {coref_id: database_primary_key_id}.
    """
    coref_to_db_id = {}
    for char in characters:
        cursor.execute("""
            INSERT INTO entities (coref_id, canonical_name, category, gender_argmax)
            VALUES (?, ?, ?, ?)
            ON CONFLICT(coref_id) DO UPDATE SET
                canonical_name=excluded.canonical_name,
                gender_argmax=excluded.gender_argmax
        """, (char["coref_id"], char["canonical_name"], char["category"], char["gender_argmax"]))

        cursor.execute("SELECT id FROM entities WHERE coref_id = ?", (char["coref_id"],))
        coref_to_db_id[char["coref_id"]] = cursor.fetchone()[0]

    return coref_to_db_id


def insert_mentions(cursor, mentions, document_id, coref_map):
    # type: (sqlite3.Cursor, list[dict], str, dict[int, int]) -> None
    """Bulk inserts in-text entity mentions using mapped database IDs."""
    records = [
        (
            coref_map.get(m["coref_id"]),
            document_id,
            m["mention_text"],
            m["start_char"],
            m["end_char"],
            "booknlp",
        )
        for m in mentions
    ]
    cursor.executemany("""
        INSERT INTO entity_mentions 
        (entity_id, document_id, mention_text, start_char, end_char, source_model)
        VALUES (?, ?, ?, ?, ?, ?)
    """, records)


def insert_quotes(cursor, quotes, document_id, coref_map):
    # type: (sqlite3.Cursor, list[dict], str, dict[int, int]) -> None
    """Bulk inserts spoken dialogue quotes using mapped database IDs."""
    records = [
        (
            coref_map.get(q["coref_id"]),
            document_id,
            q["quote_text"],
            q["start_char"],
            q["end_char"],
        )
        for q in quotes
    ]
    cursor.executemany("""
        INSERT INTO quotes 
        (entity_id, document_id, quote_text, start_char, end_char)
        VALUES (?, ?, ?, ?, ?)
    """, records)