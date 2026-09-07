### 1. Master Documents Table (`documents`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|`document_id` passed into ingestion functions|**DONE**|Unique text document identifier|
|`title`|Handled at app level before DB execution|**HANDLED_BY_SYSTEM**|User or system title string|
|`full_text`|Source file text|**HANDLED_BY_SYSTEM**|Raw text contents of document|
|`word_count`|`len(token_map)`|**DONE**|Total count of word tokens parsed|
|`created_at`|SQLite `DEFAULT CURRENT_TIMESTAMP`|**HANDLED_BY_SYSTEM**|Record insertion timestamp|
|`updated_at`|SQLite `DEFAULT CURRENT_TIMESTAMP`|**HANDLED_BY_SYSTEM**|Record modification timestamp|

### 2. Master Entities Table (`entities`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Primary Key `AUTOINCREMENT` (`coref_to_db_id`)|**DONE**|Auto-generated database key|
|`coref_id`|`char["coref_id"]` (`parse_characters`)|**DONE**|BookNLP coreference cluster index|
|`canonical_name`|`char["canonical_name"]` (`parse_characters`)|**DONE**|Resolved main character name|
|`category`|`char["category"]` (`"PER"`)|**DONE**|Entity classification (default `'PER'`)|
|`gender_argmax`|`char["gender_argmax"]` (`parse_characters`)|**DONE**|Inferred gender label|
|`note_path`|Reserved for lore file path|**HANDLED_BY_SYSTEM**|Unused by BookNLP (set to `NULL`)|
|`is_user_created`|Default `0`|**HANDLED_BY_SYSTEM**|Flag for manual UI entities (set to `0`)|
|`metadata_json`|Reserved for extra attributes|**HANDLED_BY_SYSTEM**|Unused by BookNLP (set to `NULL`)|

### 3. Positional Entity Mentions Table (`entity_mentions`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Primary Key `AUTOINCREMENT`|**HANDLED_BY_SYSTEM**|Auto-generated database key|
|`entity_id`|`coref_map.get(m["coref_id"])` (`insert_mentions`)|**DONE**|Foreign key linking to `entities.id`|
|`document_id`|`document_id` (`insert_mentions`)|**DONE**|Foreign key linking to `documents.id`|
|`mention_text`|`m["mention_text"]` (`parse_mentions`)|**DONE**|Exact surface phrase used|
|`start_char`|`token_map[start_tok]["start_char"]` (`parse_mentions`)|**DONE**|Start character offset span|
|`end_char`|`token_map[end_tok]["end_char"]` (`parse_mentions`)|**DONE**|End character offset span|
|`confidence`|Default `1.0`|**HANDLED_BY_SYSTEM**|Model confidence rating (set to `1.0`)|
|`source_model`|Hardcoded `'booknlp'` in `insert_mentions`|**DONE**|Source model string identifier|

### 4. Spoken Dialogue Table (`quotes`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Primary Key `AUTOINCREMENT`|**HANDLED_BY_SYSTEM**|Auto-generated database key|
|`entity_id`|`coref_map.get(q["coref_id"])` (`insert_quotes`)|**DONE**|Foreign key linking to speaker `entities.id`|
|`document_id`|`document_id` (`insert_quotes`)|**DONE**|Foreign key linking to `documents.id`|
|`quote_text`|`q["quote_text"]` (`parse_quotes`)|**DONE**|Extracted verbatim spoken dialogue|
|`start_char`|`token_map[q_start]["start_char"]` (`parse_quotes`)|**DONE**|Start character offset span|
|`end_char`|`token_map[q_end]["end_char"]` (`parse_quotes`)|**DONE**|End character offset span|
|`addressee_entity_id`|Reserved for listener resolution|**HANDLED_BY_SYSTEM**|Unused by BookNLP (set to `NULL`)|

### 5. Foundational Word Tokens Table (`word_tokens`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Primary Key `AUTOINCREMENT`|**HANDLED_BY_SYSTEM**|Auto-generated database key|
|`document_id`|`document_id` (`parse_tokens`)|**DONE**|Foreign key linking to `documents.id`|
|`sentence_id`|`int(row["sentence_ID"])` (`parse_tokens`)|**DONE**|Sentence index within document|
|`token_index`|`int(row["token_ID_within_document"])` (`parse_tokens`)|**DONE**|Absolute token index within document|
|`word`|`row["word"]` (`parse_tokens`)|**DONE**|Verbatim text string of word|
|`lemma`|`row["lemma"]` (`parse_tokens`)|**DONE**|Base dictionary form of word|
|`pos_tag`|`row["POS_tag"]` (`parse_tokens`)|**DONE**|Part of speech tag|
|`supersense`|`row["supersense"]` (`parse_tokens`)|**DONE**|WordNet semantic class (or `None`)|
|`start_char`|`int(row["byte_onset"])` (`parse_tokens`)|**DONE**|Absolute start byte/char offset|
|`end_char`|`int(row["byte_offset"])` (`parse_tokens`)|**DONE**|Absolute end byte/char offset|

### 6. Reserved System Tables (`tag_definitions` & `text_annotations`)

#### Taxonomy Table (`tag_definitions`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for future tags/taxonomy IDs|
|`name`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for future tag names|
|`category`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for future tag category groups|
|`color_hex`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for UI styling|
|`created_at`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved system timestamp|

#### Overlay Ledger Table (`text_annotations`)

|**Database Attribute**|**Python Source (parse_booknlp.py)**|**Mapping Status**|**Description / Notes**|
|---|---|---|---|
|`id`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for user manual highlights|
|`tag_id`|Not populated by BookNLP|**RESERVED_SYSTEM**|Foreign key linking to `tag_definitions`|
|`annotation_type`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved (`'comment'`, `'bookmark'`, etc.)|
|`document_id`|Not populated by BookNLP|**RESERVED_SYSTEM**|Foreign key linking to `documents.id`|
|`start_char`|Not populated by BookNLP|**RESERVED_SYSTEM**|Start character offset for UI highlights|
|`end_char`|Not populated by BookNLP|**RESERVED_SYSTEM**|End character offset for UI highlights|
|`highlighted_text`|Not populated by BookNLP|**RESERVED_SYSTEM**|Cached highlight string snippet|
|`properties_json`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved for UI JSON metadata|
|`created_at`|Not populated by BookNLP|**RESERVED_SYSTEM**|Reserved system timestamp|