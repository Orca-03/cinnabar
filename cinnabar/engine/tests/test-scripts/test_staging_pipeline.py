import json
import sqlite3
import unittest

from cinnabar.engine.db.staging_db_store import (
    reject_staging_item,
    promote_staging_item,
    fetch_staging_queue,
    queue_for_staging
) 

import csv
import json
import sqlite3
from pathlib import Path
from typing import TextIO


class TestStagingPipeline(unittest.TestCase):

    def setUp(self):
        """Sets up an in-memory database with production and staging schemas."""
        self.conn = sqlite3.connect(":memory:")
        self.cursor = self.conn.cursor()

        # 1. Initialize core production tables
        self.cursor.executescript("""
            CREATE TABLE tokens (
                token_id INTEGER PRIMARY KEY,
                word TEXT,
                start_char INTEGER,
                end_char INTEGER,
                pos_tag TEXT,
                supersense TEXT
            );

            CREATE TABLE characters (
                coref_id INTEGER PRIMARY KEY,
                canonical_name TEXT,
                category TEXT,
                importance_score REAL
            );

            CREATE TABLE quotes (
                quote_id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote_text TEXT,
                start_char INTEGER,
                end_char INTEGER,
                speaker_coref_id INTEGER
            );

            CREATE TABLE mentions (
                mention_id INTEGER PRIMARY KEY AUTOINCREMENT,
                mention_text TEXT,
                start_char INTEGER,
                end_char INTEGER,
                coref_id INTEGER
            );
        """)

        # 2. Initialize staging_queue table
        self.cursor.executescript("""
            CREATE TABLE staging_queue (
                staging_id INTEGER PRIMARY KEY AUTOINCREMENT,
                entity_type TEXT NOT NULL,
                importance_score REAL DEFAULT 0.0,
                review_status TEXT DEFAULT 'pending',
                payload TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );

            CREATE INDEX idx_staging_triage 
            ON staging_queue (review_status, importance_score DESC);
        """)
        self.conn.commit()

    def tearDown(self):
        self.conn.close()

    def test_queue_and_smart_sort_retrieval(self):
        """Verifies that dummy items are staged and retrieved in descending importance order."""
        dummy_characters = [
            {"coref_id": 1, "canonical_name": "Minor Guard", "category": "PER", "importance_score": 0.15},
            {"coref_id": 0, "canonical_name": "Arthur Pendelton", "category": "PER", "importance_score": 0.95},
            {"coref_id": 2, "canonical_name": "Guinevere", "category": "PER", "importance_score": 0.80},
        ]

        # Stage characters
        queue_for_staging(self.cursor, "character", dummy_characters)
        self.conn.commit()

        # Fetch triage queue
        queue = fetch_staging_queue(self.cursor, entity_type="character")

        self.assertEqual(len(queue), 3)
        # Verify importance score ordering (highest first)
        self.assertEqual(queue[0]["canonical_name"], "Arthur Pendelton")
        self.assertEqual(queue[1]["canonical_name"], "Guinevere")
        self.assertEqual(queue[2]["canonical_name"], "Minor Guard")

    def test_promotion_to_main_tables(self):
        """Verifies that approving a staged item writes to main tables and updates status."""
        dummy_quote = [{
            "quote_text": "I don't know,",
            "start_char": 100,
            "end_char": 113,
            "speaker_coref_id": 0,
            "importance_score": 0.70
        }]

        queue_for_staging(self.cursor, "quote", dummy_quote)
        self.conn.commit()

        # Grab assigned staging_id
        pending = fetch_staging_queue(self.cursor, entity_type="quote")
        staging_id = pending[0]["_staging_id"]

        # Promote item
        promote_staging_item(self.conn, staging_id)

        # 1. Check main table
        self.cursor.execute("SELECT quote_text, speaker_coref_id FROM quotes")
        row = self.cursor.fetchone()
        self.assertIsNotNone(row)
        self.assertEqual(row[0], "I don't know,")
        self.assertEqual(row[1], 0)

        # 2. Check staging status updated
        self.cursor.execute("SELECT review_status FROM staging_queue WHERE staging_id = ?", (staging_id,))
        status = self.cursor.fetchone()[0]
        self.assertEqual(status, "approved")

        # 3. Ensure it no longer shows up in pending triage
        remaining_pending = fetch_staging_queue(self.cursor)
        self.assertEqual(len(remaining_pending), 0)

    def test_promotion_with_user_overrides(self):
        """Verifies that user edits during UI triage overwrite raw parser payload upon promotion."""
        dummy_character = [{
            "coref_id": 5,
            "canonical_name": "artie",
            "category": "PER",
            "importance_score": 0.50
        }]

        queue_for_staging(self.cursor, "character", dummy_character)
        self.conn.commit()

        pending = fetch_staging_queue(self.cursor)[0]
        staging_id = pending["_staging_id"]

        # User fixes name spelling in UI before clicking Approve
        user_overrides = {"canonical_name": "Arthur"}
        promote_staging_item(self.conn, staging_id, overrides=user_overrides)

        # Verify main table reflects override
        self.cursor.execute("SELECT canonical_name FROM characters WHERE coref_id = 5")
        name_in_db = self.cursor.fetchone()[0]
        self.assertEqual(name_in_db, "Arthur")

    def test_rejection_leaves_main_tables_untouched(self):
        """Verifies that rejecting an item updates staging status without writing to core DB."""
        dummy_mention = [{
            "mention_text": "the thing",
            "start_char": 200,
            "end_char": 209,
            "coref_id": 99,
            "importance_score": 0.05
        }]

        queue_for_staging(self.cursor, "mention", dummy_mention)
        self.conn.commit()

        pending = fetch_staging_queue(self.cursor)[0]
        staging_id = pending["_staging_id"]

        # Reject item
        reject_staging_item(self.conn, staging_id)

        # Main table remains empty
        self.cursor.execute("SELECT COUNT(*) FROM mentions")
        self.assertEqual(self.cursor.fetchone()[0], 0)

        # Staging status set to rejected
        self.cursor.execute("SELECT review_status FROM staging_queue WHERE staging_id = ?", (staging_id,))
        self.assertEqual(self.cursor.fetchone()[0], "rejected")


if __name__ == "__main__":
    unittest.main()