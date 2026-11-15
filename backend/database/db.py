
import json
import sqlite3
from pathlib import Path


# Store the database inside the backend/database folder.
DATABASE_PATH = Path(__file__).resolve().parent / "load_balancer.db"


def get_connection():
    """Create and return a SQLite database connection."""
    connection = sqlite3.connect(DATABASE_PATH, timeout=10)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    """Create the request history table if it does not exist."""
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS request_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id TEXT UNIQUE NOT NULL,
                server_id TEXT,
                server_name TEXT,
                server_port INTEGER,
                status TEXT NOT NULL,
                response_time_ms REAL,
                timestamp TEXT NOT NULL,
                error_message TEXT,
                payload_json TEXT,
                response_json TEXT
            )
            """
        )
        connection.commit()


def save_request(
    request_id,
    server_id,
    server_name,
    server_port,
    status,
    response_time_ms,
    timestamp,
    error_message=None,
    payload=None,
    response_data=None,
):
    """Save one completed or failed request."""
    payload_json = json.dumps(payload) if payload is not None else None
    response_json = (
        json.dumps(response_data) if response_data is not None else None
    )

    with get_connection() as connection:
        connection.execute(
            """
            INSERT OR REPLACE INTO request_history (
                request_id,
                server_id,
                server_name,
                server_port,
                status,
                response_time_ms,
                timestamp,
                error_message,
                payload_json,
                response_json
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                request_id,
                server_id,
                server_name,
                server_port,
                status,
                response_time_ms,
                timestamp,
                error_message,
                payload_json,
                response_json,
            ),
        )
        connection.commit()


def get_request_history(limit=100):
    """Return the latest request records."""
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT *
            FROM request_history
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,),
        ).fetchall()

    history = []

    for row in rows:
        record = dict(row)

        try:
            record["payload"] = (
                json.loads(record["payload_json"])
                if record["payload_json"]
                else None
            )
        except (json.JSONDecodeError, TypeError):
            record["payload"] = None

        try:
            record["response"] = (
                json.loads(record["response_json"])
                if record["response_json"]
                else None
            )
        except (json.JSONDecodeError, TypeError):
            record["response"] = None

        record.pop("payload_json", None)
        record.pop("response_json", None)
        history.append(record)

    return history


def get_database_stats():
    """Return overall request counts and per-worker statistics."""
    with get_connection() as connection:
        overall = connection.execute(
            """
            SELECT
                COUNT(*) AS total_requests,
                SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)
                    AS completed_requests,
                SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END)
                    AS failed_requests
            FROM request_history
            """
        ).fetchone()

        server_rows = connection.execute(
            """
            SELECT
                server_id,
                server_name,
                server_port,
                COUNT(*) AS requests_handled,
                AVG(
                    CASE
                        WHEN status = 'completed' THEN response_time_ms
                        ELSE NULL
                    END
                ) AS average_response_time_ms
            FROM request_history
            WHERE server_id IS NOT NULL
            GROUP BY server_id, server_name, server_port
            """
        ).fetchall()

    return {
        "total_requests": overall["total_requests"] or 0,
        "completed_requests": overall["completed_requests"] or 0,
        "failed_requests": overall["failed_requests"] or 0,
        "server_statistics": [dict(row) for row in server_rows],
    }
