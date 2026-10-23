import sqlite3
from pathlib import Path

# Paths relative to this script
DB_DIR = Path(__file__).parent
DB_FILE = DB_DIR / "cinnabar.db"
SCHEMA_FILE = DB_DIR / "schema.sql"

def init_database():
    print(f"Initializing database at: {DB_FILE}")
    conn = sqlite3.connect(DB_FILE)
    
    with open(SCHEMA_FILE, "r", encoding="utf-8") as f:
        schema_script = f.read()
    
    conn.executescript(schema_script)
    conn.commit()
    conn.close()
    print("Database tables created successfully!")

if __name__ == "__main__":
    init_database()