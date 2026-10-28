import io
import json
import unittest
from pathlib import Path

from engine.parse_booknlp import (
    parse_characters,
    parse_mentions,
    parse_quotes,
    parse_tokens,
    read_tsv_file,
    read_tsv_stream,
)

# File to test parse_booknlp.py
# parse_booknlp.py is used to turn BookNLP outputs into 

# Resolve path to test_output relative to this test file location
TEST_DIR = Path(__file__).resolve().parent
SAMPLE_DIR = TEST_DIR / "test_output_booknlp"

class TestTSVReader(unittest.TestCase):
    """Step 1: Test reading a TSV stream into dictionaries using in-memory string streams."""

    def test_read_tsv_stream_basic(self):
        """Testing: read_tsv_stream converts a TSV string into a list of dicts"""
        mock_tsv = (
            "token_ID_within_document\tbyte_onset\tbyte_offset\n"
            "0\t0\t5\n"
            "1\t6\t11\n"
        )
        stream = io.StringIO(mock_tsv)

        result = read_tsv_stream(stream)

        self.assertEqual(len(result), 2)
        self.assertEqual(result[0]["token_ID_within_document"], "0")
        self.assertEqual(result[0]["byte_onset"], "0")
        self.assertEqual(result[0]["byte_offset"], "5")
        self.assertEqual(result[1]["byte_offset"], "11")


class TestTSVFileReader(unittest.TestCase):
    """Test reading real TSV sample files from disk."""

    def test_read_tsv_file_real_tokens(self):
        """Testing: read_tsv_file loads and parses the real sample tokens file"""
        tokens_path = SAMPLE_DIR / "sample_test.tokens"

        result = read_tsv_file(tokens_path)

        self.assertGreater(
            len(result), 0, f"The file at {tokens_path} was empty or missing"
        )

        first_row = result[0]
        self.assertIn("token_ID_within_document", first_row)
        self.assertIn("byte_onset", first_row)
        self.assertIn("byte_offset", first_row)

    def test_read_tsv_file_missing_path(self):
        """Testing: read_tsv_file safely returns [] when given a missing file path"""
        fake_path = SAMPLE_DIR / "non_existent_file.tokens"
        result = read_tsv_file(fake_path)
        self.assertEqual(result, [])


class TestBookNLPParser(unittest.TestCase):
    """Integration tests validating entity, quote, character, and supersense parsers against real sample files."""

    def test_parse_tokens_real_file(self):
        """Testing: parse_tokens loads real sample_test.tokens file from test_output"""
        tokens_path = SAMPLE_DIR / "sample_test.tokens"

        rows = read_tsv_file(tokens_path)
        tokens = parse_tokens(rows)

        self.assertIsInstance(tokens, dict)
        self.assertGreater(len(tokens), 0)
        self.assertIn(0, tokens)  # Verify first token ID was mapped

    def test_parse_tokens_with_supersense(self):
        """Verify parse_tokens extracts offsets, pos tags, fine pos tags, lemmas, and supersense data."""
        tokens_path = SAMPLE_DIR / "sample_test.tokens"
        rows = read_tsv_file(tokens_path)

        tokens = parse_tokens(rows)

        self.assertIsInstance(tokens, dict)
        self.assertGreater(len(tokens), 0)
        self.assertIn(4, tokens)

        # Check explicit token dictionary structure for 'think'
        tok_4 = tokens[4]
        self.assertEqual(tok_4["word"], "think")
        self.assertEqual(tok_4["lemma"], "think")
        self.assertEqual(tok_4["pos_tag"], "VERB")
        self.assertEqual(tok_4["fine_pos_tag"], "VB")
        self.assertEqual(tok_4["start_char"], 10)
        self.assertEqual(tok_4["end_char"], 15)

    def test_parse_characters(self):
        """Verify parse_characters extracts coref IDs and canonical names from .book JSON."""
        book_path = SAMPLE_DIR / "sample_test.book"

        with open(book_path, mode="r", encoding="utf-8") as f:
            book_data = json.load(f)

        characters = parse_characters(book_data)

        self.assertIsInstance(characters, list)
        self.assertEqual(len(characters), 2)

        # Check Arthur entity
        arthur = next(c for c in characters if c["canonical_name"] == "Arthur")
        self.assertEqual(arthur["coref_id"], 0)
        self.assertEqual(arthur["category"], "PER")

    def test_parse_mentions(self):
        """Verify parse_mentions resolves character spans against the token_map."""
        tokens_path = SAMPLE_DIR / "sample_test.tokens"
        entities_path = SAMPLE_DIR / "sample_test.entities"

        token_rows = read_tsv_file(tokens_path)
        entity_rows = read_tsv_file(entities_path)

        token_map = parse_tokens(token_rows)
        mentions = parse_mentions(entity_rows, token_map)

        self.assertIsInstance(mentions, list)
        self.assertGreater(len(mentions), 0)

        # Verify first mention ("I") span mapping
        first_mention = mentions[0]
        self.assertEqual(first_mention["coref_id"], 3)
        self.assertEqual(first_mention["category"], "PER")
        self.assertEqual(first_mention["mention_text"], "I")
        self.assertEqual(first_mention["start_char"], 2)
        self.assertEqual(first_mention["end_char"], 3)

    def test_parse_quotes(self):
        """Verify parse_quotes resolves dialogue character spans against the token_map."""
        tokens_path = SAMPLE_DIR / "sample_test.tokens"
        quotes_path = SAMPLE_DIR / "sample_test.quotes"

        token_rows = read_tsv_file(tokens_path)
        quote_rows = read_tsv_file(quotes_path)

        token_map = parse_tokens(token_rows)
        quotes = parse_quotes(quote_rows, token_map)

        self.assertIsInstance(quotes, list)
        self.assertEqual(len(quotes), 2)

        first_quote = quotes[0]
        self.assertEqual(first_quote["coref_id"], 0)
        self.assertEqual(first_quote["start_char"], 1)
        self.assertEqual(first_quote["end_char"], 39)
        self.assertIn("do n't think we should go in there", first_quote["quote_text"])


if __name__ == "__main__":
    unittest.main(verbosity=2)