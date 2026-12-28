from app.database import get_database_url, get_db_connection


def get_farmer_stats() -> dict:
    if not get_database_url():
        raise RuntimeError("POSTGRES_NOT_CONFIGURED")

    with get_db_connection() as connection:
        total_ids = connection.execute(
            "SELECT COUNT(*) FROM farmers"
        ).fetchone()[0]
        total_logins = connection.execute(
            """
            SELECT COUNT(*)
            FROM farmer_auth_events
            WHERE status = 'success'
            """
        ).fetchone()[0]
        unique_farmers = connection.execute(
            """
            SELECT COUNT(DISTINCT farmer_id)
            FROM farmer_auth_events
            WHERE status = 'success' AND farmer_id IS NOT NULL
            """
        ).fetchone()[0]
        logins_by_method = dict(connection.execute(
            """
            SELECT login_method, COUNT(*)
            FROM farmer_auth_events
            WHERE status = 'success'
            GROUP BY login_method
            """
        ).fetchall())
        ids_by_district = dict(connection.execute(
            """
            SELECT district, COUNT(*)
            FROM farmers
            GROUP BY district
            """
        ).fetchall())
        ids_by_date = [
            {"date": row[0].isoformat(), "count": row[1]}
            for row in connection.execute(
                """
                SELECT created_at::date, COUNT(*)
                FROM farmers
                GROUP BY created_at::date
                ORDER BY created_at::date DESC
                LIMIT 30
                """
            ).fetchall()
        ]
        activity_24h = connection.execute(
            """
            SELECT COUNT(*)
            FROM farmer_auth_events
            WHERE created_at >= NOW() - INTERVAL '24 hours'
            """
        ).fetchone()[0]
        activity_7d = connection.execute(
            """
            SELECT COUNT(*)
            FROM farmer_auth_events
            WHERE created_at >= NOW() - INTERVAL '7 days'
            """
        ).fetchone()[0]

    return {
        "total_ids_created": total_ids,
        "total_logins": total_logins,
        "unique_farmers_logged_in": unique_farmers,
        "logins_by_method": logins_by_method,
        "ids_by_district": ids_by_district,
        "ids_by_date": ids_by_date,
        "recent_activity_count": {
            "24h": activity_24h,
            "7d": activity_7d,
        },
    }
