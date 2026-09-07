import io
import unittest
from pathlib import Path

from engine.parse_booknlp import parse_tokens, read_tsv_file, read_tsv_stream

# Resolve path to test_output relative to this test file location
TEST_DIR = Path(__file__).resolve().parent
SAMPLE_DIR = TEST_DIR / "test_output"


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


def test_parse_tokens_real_file():
    """Testing: parse_tokens loads real sample_test.tokens file from test_output"""
    tokens_path = SAMPLE_DIR / "sample_test.tokens"
    document_id = "chapters/ch1.md"

    rows = read_tsv_file(tokens_path)
    token_map, tokens = parse_tokens(rows, document_id)

    assert isinstance(token_map, dict)
    assert len(token_map) > 0
    assert 0 in token_map  # Verify first token ID was mapped in token_map

    assert isinstance(tokens, list)
    assert len(tokens) > 0
    assert tokens[0]["document_id"] == document_id


if __name__ == "__main__":
    unittest.main(verbosity=2)