import json
import sqlite3
from typing import Any, Dict, List, Optional

# Not part of MVP. 
# This staging_db_store.py would only be implemented if db stores term indexes / term locations. 
# Otherwise this is unnecessary. 
# For north star version

# -------------------------------------------------------------------
# 1. Ingestion: Loading Raw Parser Outputs into Staging
# -------------------------------------------------------------------

def queue_for_staging(
    cursor: sqlite3.Cursor, 
    entity_type: str, 
    items: List[Dict[str, Any]]
) -> None:
    """
    Serializes raw parser outputs into the generic staging queue.
    Expects each dict in 'items' to include an 'importance_score' key.
    item is the raw parse outputs
    """
    
    #Instead of scoring though, the user manually selects which token is going to be inserted or not.
    # Before queue for staging needs to work, we need a importance scorer to score each token first
    rows = [
        (
            entity_type,
            item.get("importance_score", 0.0),
            "pending",
            json.dumps(item),
        )
        for item in items
    ]

    cursor.executemany(
        """
        INSERT INTO staging_queue (entity_type, importance_score, review_status, payload)
        VALUES (?, ?, ?, ?)
        """,
        rows
    )


# -------------------------------------------------------------------
# 2. UI Triage: Smart Sorting Queue Queries
# -------------------------------------------------------------------

def fetch_staging_queue(
    cursor: sqlite3.Cursor, 
    entity_type: Optional[str] = None, 
    min_importance: float = 0.0, 
    limit: int = 50
) -> List[Dict[str, Any]]:
    """
    Fetches pending items sorted by narrative importance.
    Deserializes the JSON payload back into Python dicts for the React UI.
    """
    
    #In your app, the user might want to fetch all pending items,
    # or they might want to fetch only pending items where the entity_type is "character". 
    # Because filters are optional, you can't write a single static SQL query. 
    # You have to build it piece by piece.
    
    # 1. Start with a base query that always runs
    query = """
        SELECT staging_id, entity_type, importance_score, payload 
        FROM staging_queue
        WHERE review_status = 'pending' AND importance_score >= ?
    """
    # Initialize our params list with the first ? value (min_importance)
    params: List[Any] = [min_importance]

    # 2. Conditionally add to the query if the user provided an entity type
    if entity_type:
        query += " AND entity_type = ?"
        params.append(entity_type) # Add its value to our params list

    # 3. Always finish by ordering and limiting the results
    query += " ORDER BY importance_score DESC LIMIT ?"
    params.append(limit) # Add the limit integer to our params list

    # 4. Execute the dynamically built query safely
    cursor.execute(query, params)
    
    # In the future maybe sort and retrieve dynamically?
    # Actually the sorting should be a separate function entirely
    
    results = []
    for staging_id, e_type, importance, payload_json in cursor.fetchall():
        item_data = json.loads(payload_json)
        item_data["_staging_id"] = staging_id
        item_data["_entity_type"] = e_type
        item_data["importance_score"] = importance
        results.append(item_data)

    return results


# -------------------------------------------------------------------
# 3. Promotion Pipeline: Committing to Main Database
# -------------------------------------------------------------------

def promote_staging_item(
    conn: sqlite3.Connection, 
    staging_id: int, 
    overrides: Optional[Dict[str, Any]] = None
) -> None:
    """
    Promotes a staged item to the ground-truth database.
    Optionally merges manual edits/overrides from the user interface before inserting.
    """
    with conn:
        cursor = conn.cursor()

        #Why need a staging id ? Is there different staging tables per file / session?
        # 1. Fetch item from queue
        cursor.execute(
            "SELECT entity_type, payload FROM staging_queue WHERE staging_id = ?",
            (staging_id,),
        )
        row = cursor.fetchone()
        if not row:
            raise ValueError(f"Staging item {staging_id} not found.")

        entity_type, payload_json = row
        item_data = json.loads(payload_json)

        # 2. Apply any user modifications made during triage
        if overrides:
            item_data.update(overrides)

        #What table writers? There is no db_store.py I guess we have to make it?
        
        # 3. Dispatch to main table writers in db_store.py
        
        if entity_type == "character":
            db_store.insert_characters(cursor, [item_data])
        elif entity_type == "quote":
            db_store.insert_quotes(cursor, [item_data])
        elif entity_type == "mention":
            db_store.insert_mentions(cursor, [item_data])
        else:
            raise ValueError(f"Unknown entity type: {entity_type}")

        # 4. Mark item as approved in staging
        cursor.execute(
            "UPDATE staging_queue SET review_status = 'approved' WHERE staging_id = ?",
            (staging_id,),
        )


def reject_staging_item(conn: sqlite3.Connection, staging_id: int) -> None:
    """Marks an item as rejected in the staging queue without modifying main tables."""
    with conn:
        cursor = conn.cursor()
        cursor.execute(
            "UPDATE staging_queue SET review_status = 'rejected' WHERE staging_id = ?",
            (staging_id,),
        )