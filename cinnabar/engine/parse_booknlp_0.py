import csv
import json
import sqlite3
from pathlib import Path

# Absolute folder paths matching project layout
DB_DIR = Path(__file__).parent
DB_FILE = DB_DIR / "cinnabar.db"

def parse_and_store_booknlp(base_file_path: str, document_id: str):
    """
    Parses BookNLP output files (.tokens, .entities, .quotes, .book)
    and populates the SQLite database.
    
    :param base_file_path: Path without extension (e.g., "test/sample_test")
    :param document_id: Relative chapter path (e.g., "chapters/ch1.md")
    """
    base = Path(base_file_path)
    
    tokens_file = base.with_suffix('.tokens')
    entities_file = base.with_suffix('.entities')
    quotes_file = base.with_suffix('.quotes')
    book_file = base.with_suffix('.book')

    # 1. Map token IDs to character byte offsets
    token_map = {}
    with open(tokens_file, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            token_map[int(row['token_ID_within_document'])] = {
                'start_char': int(row['byte_onset']),
                'end_char': int(row['byte_offset'])
            }

    # 2. Extract Character Profiles (.book)
    characters_data = []
    if book_file.exists():
        with open(book_file, mode='r', encoding='utf-8') as f:
            book_json = json.load(f)
            for char in book_json.get("characters", []):
                proper_names = [m['n'] for m in char.get('mentions', {}).get('proper', [])]
                canonical_name = proper_names[0] if proper_names else f"Character_{char['id']}"
                
                characters_data.append({
                    "coref_id": char['id'],
                    "canonical_name": canonical_name,
                    "category": "PER",
                    "gender_argmax": char.get('g', {}).get('argmax')
                })

    # 3. Extract Spans / Mentions (.entities)
    mentions_data = []
    with open(entities_file, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            start_tok = int(row['start_token'])
            end_tok = int(row['end_token'])
            
            mentions_data.append({
                "coref_id": int(row['COREF']),
                "category": row['cat'],
                "mention_text": row['text'],
                "start_char": token_map[start_tok]['start_char'],
                "end_char": token_map[end_tok]['end_char']
            })

    # 4. Extract Quotes (.quotes)
    quotes_data = []
    with open(quotes_file, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f, delimiter='\t')
        for row in reader:
            q_start = int(row['quote_start'])
            q_end = int(row['quote_end'])
            
            quotes_data.append({
                "coref_id": int(row['char_id']),
                "quote_text": row['quote'],
                "start_char": token_map[q_start]['start_char'],
                "end_char": token_map[q_end]['end_char']
            })

    # 5. Insert into SQLite Database
    with sqlite3.connect(DB_FILE) as conn:
        cursor = conn.cursor()

        # Insert/Update Master Entities
        coref_to_db_id = {}
        for char in characters_data:
            cursor.execute("""
                INSERT INTO entities (coref_id, canonical_name, category, gender_argmax)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(coref_id) DO UPDATE SET
                    canonical_name=excluded.canonical_name,
                    gender_argmax=excluded.gender_argmax
            """, (char['coref_id'], char['canonical_name'], char['category'], char['gender_argmax']))
            
            # Fetch the autoincremented SQLite entity ID
            cursor.execute("SELECT id FROM entities WHERE coref_id = ?", (char['coref_id'],))
            coref_to_db_id[char['coref_id']] = cursor.fetchone()[0]

        # Insert In-Text Mentions
        for mention in mentions_data:
            entity_id = coref_to_db_id.get(mention['coref_id'])
            cursor.execute("""
                INSERT INTO entity_mentions 
                (entity_id, document_id, mention_text, start_char, end_char, source_model)
                VALUES (?, ?, ?, ?, ?, 'booknlp')
            """, (entity_id, document_id, mention['mention_text'], mention['start_char'], mention['end_char']))

        # Insert Spoken Dialogue Quotes
        for quote in quotes_data:
            entity_id = coref_to_db_id.get(quote['coref_id'])
            cursor.execute("""
                INSERT INTO quotes 
                (entity_id, document_id, quote_text, start_char, end_char)
                VALUES (?, ?, ?, ?, ?)
            """, (entity_id, document_id, quote['quote_text'], quote['start_char'], quote['end_char']))

    print(f"Successfully ingested BookNLP results into {DB_FILE}")

# Quick run test
if __name__ == "__main__":
    # Test using your sample output path
    test_base_path = Path(__file__).parent.parent / "test" / "test_output" / "sample_test"
    parse_and_store_booknlp(str(test_base_path), document_id="chapters/ch1.md")