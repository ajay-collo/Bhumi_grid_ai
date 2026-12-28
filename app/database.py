from contextlib import contextmanager
from typing import Iterator, Optional

from psycopg import Connection
from psycopg_pool import ConnectionPool
from app.config import DATABASE_URL as DEFAULT_DATABASE_URL


DATABASE_URL = DEFAULT_DATABASE_URL

_pool: Optional[ConnectionPool] = None

SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS farmers (
    farmer_id TEXT PRIMARY KEY,
    identity_key TEXT,
    farmer_name TEXT NOT NULL,
    village TEXT NOT NULL,
    taluka TEXT NOT NULL,
    district TEXT NOT NULL,
    land_crop_note TEXT,
    eligibility_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_source TEXT NOT NULL DEFAULT 'registration',
    last_login_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS farmers_identity_key_idx
    ON farmers(identity_key)
    WHERE identity_key IS NOT NULL;

CREATE TABLE IF NOT EXISTS farmer_auth_events (
    id BIGSERIAL PRIMARY KEY,
    farmer_id TEXT NULL REFERENCES farmers(farmer_id) ON DELETE SET NULL,
    login_method TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('success', 'not_found', 'error')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS farmer_auth_events_created_at_idx
    ON farmer_auth_events(created_at);
CREATE INDEX IF NOT EXISTS farmer_auth_events_method_idx
    ON farmer_auth_events(login_method);
CREATE INDEX IF NOT EXISTS farmers_district_idx
    ON farmers(district);
CREATE INDEX IF NOT EXISTS farmers_created_at_idx
    ON farmers(created_at);
"""


def get_database_url() -> str:
    return DATABASE_URL or os.getenv("DATABASE_URL", "").strip()


def init_db() -> bool:
    global _pool

    database_url = get_database_url()
    if not database_url:
        return False

    if _pool is None:
        _pool = ConnectionPool(
            conninfo=database_url,
            min_size=1,
            max_size=10,
            open=True,
        )

    with _pool.connection() as connection:
        connection.execute(
            SCHEMA_SQL
        )
    return True


@contextmanager
def get_db_connection() -> Iterator[Connection]:
    if _pool is None:
        raise RuntimeError("PostgreSQL is not configured. Set DATABASE_URL.")

    with _pool.connection() as connection:
        yield connection
