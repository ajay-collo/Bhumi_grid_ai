from app.database import DictRow, _Pg8000Cursor
from app.database import _pg8000_connect


class _Cursor:
    description = [("farmer_id",), ("farmer_name",)]
    rowcount = 1

    def fetchone(self):
        return ("MH-ABC", "Farmer")

    def fetchall(self):
        return [("MH-ABC", "Farmer")]


def test_pg8000_cursor_maps_rows_by_column_name_and_position() -> None:
    cursor = _Pg8000Cursor(_Cursor())

    row = cursor.fetchone()

    assert isinstance(row, DictRow)
    assert row["farmer_id"] == row[0] == "MH-ABC"
    assert row["farmer_name"] == row[1] == "Farmer"


def test_pg8000_cursor_preserves_column_order_for_aggregate_rows() -> None:
    rows = _Pg8000Cursor(_Cursor()).fetchall()

    assert rows == [{"farmer_id": "MH-ABC", "farmer_name": "Farmer"}]
    assert rows[0][0] == "MH-ABC"


def test_pg8000_dsn_decodes_credentials_and_ipv6_host(monkeypatch) -> None:
    import pg8000.dbapi

    expected = object()
    captured = {}

    def connect(**kwargs):
        captured.update(kwargs)
        return expected

    monkeypatch.setattr(pg8000.dbapi, "connect", connect)
    connection = _pg8000_connect(
        "postgresql://farmer%40example:p%3Ass@[::1]:5544/land%20records?sslmode=disable"
    )

    assert connection._connection is expected
    assert captured == {
        "host": "::1",
        "port": 5544,
        "database": "land records",
        "user": "farmer@example",
        "password": "p:ss",
        "ssl_context": False,
    }
