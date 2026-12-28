from app.database import get_database_url, get_db_connection


def record_auth_event(
    farmer_id: str | None,
    login_method: str,
    status: str,
) -> None:
    if not get_database_url():
        raise RuntimeError("POSTGRES_NOT_CONFIGURED")

    with get_db_connection() as connection:
        recorded_farmer_id = None
        if farmer_id:
            exists = connection.execute(
                "SELECT 1 FROM farmers WHERE farmer_id = %s",
                (farmer_id,),
            ).fetchone()
            if exists:
                recorded_farmer_id = farmer_id

        connection.execute(
            """
            INSERT INTO farmer_auth_events (
                farmer_id,
                login_method,
                status
            ) VALUES (%s, %s, %s)
            """,
            (recorded_farmer_id, login_method, status),
        )
        if status == "success" and recorded_farmer_id:
            connection.execute(
                """
                UPDATE farmers
                SET last_login_at = NOW()
                WHERE farmer_id = %s
                """,
                (recorded_farmer_id,),
            )
        connection.commit()
