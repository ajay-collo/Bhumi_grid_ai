import hashlib
import json
from datetime import datetime, timezone

from app.database import get_database_url, get_db_connection
from app.farmer.identity import build_farmer_id


def identity_key(details: dict) -> str:
    identity_json = json.dumps(details, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(identity_json.encode("utf-8")).hexdigest()


def save_farmer(
    details: dict,
    eligibility: dict,
    created_source: str,
) -> tuple[str, bool, str]:
    if not get_database_url():
        raise RuntimeError("POSTGRES_NOT_CONFIGURED")

    key = identity_key(details)
    with get_db_connection() as connection:
        existing = connection.execute(
            "SELECT farmer_id, created_at FROM farmers WHERE identity_key = %s",
            (key,),
        ).fetchone()
        if existing:
            return str(existing[0]), True, existing[1].isoformat()

        for attempt in range(1000):
            farmer_id = build_farmer_id(key, details["district"], attempt)
            created_at = datetime.now(timezone.utc)
            try:
                connection.execute(
                    """
                    INSERT INTO farmers (
                        farmer_id, identity_key, farmer_name, village, taluka,
                        district, land_crop_note, eligibility_json, created_at,
                        created_source
                    ) VALUES (
                        %s, %s, %s, %s, %s, %s, %s, %s::jsonb, %s, %s
                    )
                    """,
                    (
                        farmer_id,
                        key,
                        details["farmer_name"],
                        details["village"],
                        details["taluka"],
                        details["district"],
                        details.get("land_crop_note") or details.get("survey_no"),
                        json.dumps(eligibility, ensure_ascii=False),
                        created_at,
                        created_source,
                    ),
                )
                connection.commit()
                return farmer_id, False, created_at.isoformat()
            except Exception as error:
                connection.rollback()
                duplicate = connection.execute(
                    "SELECT 1 FROM farmers WHERE farmer_id = %s",
                    (farmer_id,),
                ).fetchone()
                if duplicate is None:
                    raise error

    raise RuntimeError("UNABLE_TO_GENERATE_FARMER_ID")


def get_farmer(farmer_id: str) -> dict | None:
    if not get_database_url():
        raise RuntimeError("POSTGRES_NOT_CONFIGURED")

    with get_db_connection() as connection:
        row = connection.execute(
            """
            SELECT farmer_id, farmer_name, village, taluka, district,
                   land_crop_note, eligibility_json, created_at
            FROM farmers
            WHERE farmer_id = %s
            """,
            (farmer_id,),
        ).fetchone()

    if row is None:
        return None

    return {
        "farmer_id": row[0],
        "details": {
            "farmer_name": row[1],
            "village": row[2],
            "taluka": row[3],
            "district": row[4],
            "land_crop_note": row[5],
        },
        "eligibility": row[6] if isinstance(row[6], dict) else json.loads(row[6]),
        "created_at": row[7].isoformat(),
    }
