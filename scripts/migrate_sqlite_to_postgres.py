import json
import os
import sqlite3
from pathlib import Path

from app.database import connect_database


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SQLITE_DB = PROJECT_ROOT / "farmer_records.sqlite3"


def migrate() -> int:
    database_url = os.getenv("DATABASE_URL", "").strip()
    if not database_url:
        raise RuntimeError("DATABASE_URL is required")
    if not SQLITE_DB.exists():
        print(f"No SQLite database found at {SQLITE_DB}; nothing to migrate.")
        return 0

    sqlite_connection = sqlite3.connect(SQLITE_DB)
    sqlite_connection.row_factory = sqlite3.Row
    rows = sqlite_connection.execute(
        """
        SELECT farmer_id, identity_key, details_json, eligibility_json, created_at
        FROM farmers
        """
    ).fetchall()
    sqlite_connection.close()

    migrated = 0
    with connect_database(database_url) as postgres:
        with postgres.cursor() as cursor:
            for row in rows:
                details = json.loads(row["details_json"])
                eligibility = json.loads(row["eligibility_json"])
                cursor.execute(
                    """
                    INSERT INTO farmers (
                        farmer_id,
                        identity_key,
                        farmer_name,
                        village,
                        taluka,
                        district,
                        land_crop_note,
                        eligibility_json,
                        created_at,
                        created_source
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s, 'migration'
                    )
                    ON CONFLICT (farmer_id) DO NOTHING
                    """,
                    (
                        row["farmer_id"],
                        row["identity_key"],
                        details["farmer_name"].strip(),
                        details["village"].strip(),
                        details["taluka"].strip(),
                        details["district"].strip(),
                        details.get("land_crop_note") or details.get("survey_no"),
                        json.dumps(eligibility, ensure_ascii=False),
                        row["created_at"],
                    ),
                )
                migrated += cursor.rowcount

    print(f"Migrated {migrated} farmer record(s) to PostgreSQL.")
    return migrated


if __name__ == "__main__":
    migrate()
