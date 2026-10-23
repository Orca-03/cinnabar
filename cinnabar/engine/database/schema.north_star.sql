PRAGMA foreign_keys = ON;

-- 1. Master Documents Table
CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY,               -- Relative path (e.g., "chapters/ch1.md") or UUID
    title TEXT NOT NULL,
    full_text TEXT,                    -- Raw text content (optional to store)
    word_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Master Entities (BookNLP + User Created)
CREATE TABLE IF NOT EXISTS entities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    coref_id INTEGER UNIQUE,           -- BookNLP cluster ID (NULL if user-created)
    canonical_name TEXT NOT NULL,      -- e.g., "Arthur Dent"
    category TEXT NOT NULL,            -- 'PER', 'LOC', 'FAC', 'ITEM', 'CUSTOM'
    gender_argmax TEXT,                -- Inferred pronouns ('he/him', 'she/her', 'they/them')
    note_path TEXT,                    -- Relative path to lore file (e.g., "lore/arthur.md")
    is_user_created BOOLEAN DEFAULT 0,
    metadata_json TEXT,                -- Extra payload/attributes
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Positional Entity Mentions (Editor Highlights for Entities)
CREATE TABLE IF NOT EXISTS entity_mentions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_id INTEGER NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    mention_text TEXT NOT NULL,        -- Exact text highlighted
    start_char INTEGER NOT NULL,       -- Absolute byte/char start offset
    end_char INTEGER NOT NULL,         -- Absolute byte/char end offset
    confidence REAL DEFAULT 1.0,       -- ML score
    source_model TEXT NOT NULL DEFAULT 'booknlp', -- 'booknlp', 'gliner', 'user_manual'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Spoken Dialogue
CREATE TABLE IF NOT EXISTS quotes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_id INTEGER REFERENCES entities(id) ON DELETE SET NULL, -- Speaker
    document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    quote_text TEXT NOT NULL,
    start_char INTEGER NOT NULL,       -- Start offset in document
    end_char INTEGER NOT NULL,         -- End offset in document
    addressee_entity_id INTEGER REFERENCES entities(id) ON DELETE SET NULL, -- Listener
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Custom Tag Taxonomy / Dictionary
CREATE TABLE IF NOT EXISTS tag_definitions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,         -- Tag label (e.g., "Foreshadowing")
    category TEXT DEFAULT 'general',   -- Taxonomy group (e.g., "narrative_device")
    color_hex TEXT DEFAULT '#3b82f6',  -- UI color highlight
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. Spatial Text Annotations & Overlay Ledger
CREATE TABLE IF NOT EXISTS text_annotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tag_id INTEGER REFERENCES tag_definitions(id) ON DELETE CASCADE,
    annotation_type TEXT NOT NULL CHECK(
        annotation_type IN ('tag', 'comment', 'bookmark', 'ai_flag')
    ) DEFAULT 'tag',
    document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    start_char INTEGER NOT NULL,       -- Start byte/char offset
    end_char INTEGER NOT NULL,         -- End byte/char offset
    highlighted_text TEXT,             -- Cached text snippet for tooltips
    properties_json TEXT,              -- Freeform payload (e.g., {"note": "Turning point"})
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Foundational Word Tokens (BookNLP Tokenization & Semantic Tags)
CREATE TABLE IF NOT EXISTS word_tokens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    sentence_id INTEGER NOT NULL,      -- Sentence index within document
    token_index INTEGER NOT NULL,      -- Absolute token index within document
    word TEXT NOT NULL,                -- Original token text
    lemma TEXT,                        -- Base form (e.g., "ran" -> "run")
    pos_tag TEXT,                      -- Part of speech (e.g., "VBD", "NN")
    supersense TEXT,                   -- Semantic tag (e.g., "verb.motion", "noun.artifact")
    start_char INTEGER NOT NULL,       -- Start byte/char offset
    end_char INTEGER NOT NULL,         -- End byte/char offset
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(document_id, token_index)   -- Guarantees clean idempotency per document
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_tokens_supersense ON word_tokens(supersense);
CREATE INDEX IF NOT EXISTS idx_tokens_lemma ON word_tokens(lemma);
CREATE INDEX IF NOT EXISTS idx_tokens_sentence ON word_tokens(document_id, sentence_id);
CREATE INDEX IF NOT EXISTS idx_tokens_spatial ON word_tokens(document_id, start_char, end_char);

-- Spatial Offset Indexes for Quick Viewport Rendering
CREATE INDEX IF NOT EXISTS idx_mentions_spatial ON entity_mentions(document_id, start_char, end_char);
CREATE INDEX IF NOT EXISTS idx_quotes_spatial ON quotes(document_id, start_char, end_char);
CREATE INDEX IF NOT EXISTS idx_annotations_spatial ON text_annotations(document_id, start_char, end_char);