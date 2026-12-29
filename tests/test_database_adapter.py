from app.database import DictRow, _Pg8000Cursor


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
