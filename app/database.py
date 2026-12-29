from __future__ import annotations

import os
import ssl
from contextlib import contextmanager
from typing import Any, Iterator, Optional
from urllib.parse import unquote, urlsplit

from app.config import DATABASE_URL as DEFAULT_DATABASE_URL

DATABASE_URL = DEFAULT_DATABASE_URL

try:
    import psycopg
    import psycopg_pool

    psycopg.pq.version()
except (ImportError, OSError, RuntimeError):
    psycopg = None
    psycopg_pool = None

_pool: Any = None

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


class DictRow(dict):
    """Dictionary database row that also supports legacy numeric indexing."""

    def __getitem__(self, key: Any) -> Any:
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)


class _Pg8000Cursor:
    def __init__(self, cursor: Any):
        self._cursor = cursor
        self._columns = [column[0] for column in (cursor.description or ())]

    def _row(self, values: Any) -> DictRow | None:
        if values is None:
            return None
        return DictRow(zip(self._columns, values))

    def fetchone(self) -> DictRow | None:
        return self._row(self._cursor.fetchone())

    def fetchall(self) -> list[DictRow]:
        return [self._row(values) for values in self._cursor.fetchall()]

    def execute(self, query: str, params: tuple[Any, ...] | None = None) -> None:
        self._cursor.execute(query, params or ())

    @property
    def rowcount(self) -> int:
        return self._cursor.rowcount


class _Pg8000Connection:
    def __init__(self, connection: Any):
        self._connection = connection

    def execute(self, query: str, params: tuple[Any, ...] | None = None) -> _Pg8000Cursor:
        cursor = self.cursor()
        cursor.execute(query, params)
        return cursor

    def cursor(self) -> _Pg8000Cursor:
        return _Pg8000Cursor(self._connection.cursor())

    def commit(self) -> None:
        self._connection.commit()

    def rollback(self) -> None:
        self._connection.rollback()

    def close(self) -> None:
        self._connection.close()

    def __enter__(self) -> _Pg8000Connection:
        return self

    def __exit__(self, exc_type: Any, exc_value: Any, traceback: Any) -> None:
        try:
            self.rollback() if exc_type else self.commit()
        finally:
            self.close()


def _pg8000_connect(database_url: str) -> _Pg8000Connection:
    from pg8000 import dbapi

    parsed = urlsplit(database_url)
    if parsed.scheme not in {"postgres", "postgresql"} or not parsed.hostname:
        raise ValueError("DATABASE_URL must be a PostgreSQL URL with a hostname")

    query = dict(pair.split("=", 1) for pair in parsed.query.split("&") if "=" in pair)
    connect_args: dict[str, Any] = {
        "host": parsed.hostname,
        "port": parsed.port or 5432,
        "database": unquote(parsed.path.lstrip("/")),
        "user": unquote(parsed.username or ""),
        "password": unquote(parsed.password or ""),
    }
    sslmode = query.get("sslmode", "").lower()
    if sslmode in {"require", "verify-ca", "verify-full"}:
        connect_args["ssl_context"] = ssl.create_default_context()
    elif sslmode == "disable":
        connect_args["ssl_context"] = False

    return _Pg8000Connection(dbapi.connect(**connect_args))


class _Pg8000Pool:
    def __init__(self, database_url: str):
        self.database_url = database_url

    @contextmanager
    def connection(self) -> Iterator[_Pg8000Connection]:
        connection = _pg8000_connect(self.database_url)
        try:
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()


def get_database_url() -> str:
    return DATABASE_URL or os.getenv("DATABASE_URL", "").strip()


def connect_database(database_url: str) -> Any:
    if psycopg is not None:
        return psycopg.connect(database_url)
    return _pg8000_connect(database_url)


def is_database_error(error: Exception) -> bool:
    if psycopg is not None and isinstance(error, psycopg.Error):
        return True
    try:
        from pg8000.dbapi import Error as Pg8000Error
    except ImportError:
        return False
    return isinstance(error, Pg8000Error)


def init_db() -> bool:
    global _pool

    database_url = get_database_url()
    if not database_url:
        return False

    if _pool is None:
        if psycopg is not None and psycopg_pool is not None:
            _pool = psycopg_pool.ConnectionPool(
                conninfo=database_url,
                min_size=1,
                max_size=10,
                open=True,
            )
        else:
            _pool = _Pg8000Pool(database_url)

    with _pool.connection() as connection:
        connection.execute(SCHEMA_SQL)
    return True


@contextmanager
def get_db_connection() -> Iterator[Any]:
    if _pool is None:
        raise RuntimeError("PostgreSQL is not configured. Set DATABASE_URL.")

    with _pool.connection() as connection:
        yield connection
