def parse_tokens(rows):
    # -> dict[int, dict[str, int]]
    # Parses raw BookNLP .tokens rows into an in-memory lookup dictionary.
    # Returns: dict mapping token_ID -> {"start_char": byte_onset, "end_char": byte_offset}
    token_map = {}
    for row in rows:
        token_id = int(row["token_ID_within_document"])
        token_map[token_id] = {
            "start_char": int(row["byte_onset"]),
            "end_char": int(row["byte_offset"]),
        }
    return token_map


def parse_characters(book_data):
    # -> list[dict]
    # Extracts canonical character profiles and coreference metadata from .book JSON payload.
    characters = []
    for char in book_data.get("characters", []):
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


def parse_mentions(rows, token_map):
    # -> list[dict]
    # Parses .entities rows using the token_map to resolve character byte spans.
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
    # -> list[dict]
    # Parses .quotes rows using the token_map to resolve character byte spans.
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