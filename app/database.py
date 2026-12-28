import os
from contextlib import contextmanager
from typing import Iterator, Optional

from psycopg import Connection
from psycopg_pool import ConnectionPool


DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

_pool: Optional[ConnectionPool] = None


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
            """
            SELECT 1
            """
        )
    return True


@contextmanager
def get_db_connection() -> Iterator[Connection]:
    if _pool is None:
        raise RuntimeError("PostgreSQL is not configured. Set DATABASE_URL.")

    with _pool.connection() as connection:
        yield connection
