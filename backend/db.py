import os
from urllib.parse import unquote, urlparse
import pg8000.native

DEFAULT_DATABASE_URL = "postgresql://postgres:postgres@localhost:5432/dravya_ai"


def get_db_params():
    url = os.getenv("DATABASE_URL", DEFAULT_DATABASE_URL).strip()
    parsed = urlparse(url)
    return {
        "user": unquote(parsed.username) if parsed.username else "postgres",
        "password": unquote(parsed.password) if parsed.password else "postgres",
        "host": parsed.hostname or "localhost",
        "port": parsed.port or 5432,
        "database": (parsed.path or "/dravya_ai").lstrip("/") or "dravya_ai",
    }


def _connect(database=None):
    params = get_db_params()
    return pg8000.native.Connection(
        user=params["user"],
        password=params["password"],
        host=params["host"],
        port=params["port"],
        database=database or params["database"],
    )


def ensure_database_exists():
    params = get_db_params()
    target_db = params["database"]
    conn = _connect(database="postgres")
    try:
        rows = conn.run(
            "SELECT 1 FROM pg_database WHERE datname = :name",
            name=target_db,
        )
        if not rows:
            safe_name = target_db.replace('"', '""')
            conn.run(f'CREATE DATABASE "{safe_name}"')
    finally:
        conn.close()


def init_db():
    ensure_database_exists()
    conn = _connect()
    try:
        conn.run(
            """
            CREATE TABLE IF NOT EXISTS spice_submissions (
                id SERIAL PRIMARY KEY,
                filename TEXT NOT NULL,
                source TEXT NOT NULL DEFAULT 'upload',
                mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
                image_bytes BYTEA NOT NULL,
                width INTEGER NOT NULL,
                height INTEGER NOT NULL,
                is_valid_spice BOOLEAN,
                predicted_spice TEXT,
                confidence DOUBLE PRECISION,
                created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
            """
        )
    finally:
        conn.close()


def insert_submission(filename, source, mime_type, image_bytes, width, height):
    conn = _connect()
    try:
        rows = conn.run(
            """
            INSERT INTO spice_submissions
                (filename, source, mime_type, image_bytes, width, height)
            VALUES
                (:filename, :source, :mime_type, :image_bytes, :width, :height)
            RETURNING id, created_at
            """,
            filename=filename,
            source=source,
            mime_type=mime_type,
            image_bytes=image_bytes,
            width=width,
            height=height,
        )
        row = rows[0]
        return {"id": int(row[0]), "created_at": row[1].isoformat()}
    finally:
        conn.close()


def fetch_submission(submission_id):
    conn = _connect()
    try:
        rows = conn.run(
            """
            SELECT id, filename, source, mime_type, image_bytes, width, height,
                   is_valid_spice, predicted_spice, confidence, created_at
            FROM spice_submissions
            WHERE id = :submission_id
            """,
            submission_id=submission_id,
        )
        if not rows:
            return None
        r = rows[0]
        return {
            "id": int(r[0]),
            "filename": r[1],
            "source": r[2],
            "mime_type": r[3],
            "image_bytes": bytes(r[4]),
            "width": int(r[5]),
            "height": int(r[6]),
            "is_valid_spice": r[7],
            "predicted_spice": r[8],
            "confidence": float(r[9]) if r[9] is not None else None,
            "created_at": r[10].isoformat(),
        }
    finally:
        conn.close()


def update_submission_prediction(
    submission_id, is_valid_spice, predicted_spice, confidence
):
    conn = _connect()
    try:
        conn.run(
            """
            UPDATE spice_submissions
            SET is_valid_spice = :is_valid_spice,
                predicted_spice = :predicted_spice,
                confidence = :confidence
            WHERE id = :submission_id
            """,
            submission_id=submission_id,
            is_valid_spice=is_valid_spice,
            predicted_spice=predicted_spice,
            confidence=confidence,
        )
    finally:
        conn.close()


def list_recent_submissions(limit=10):
    conn = _connect()
    try:
        rows = conn.run(
            """
            SELECT id, filename, source, width, height,
                   is_valid_spice, predicted_spice, confidence, created_at
            FROM spice_submissions
            ORDER BY id DESC
            LIMIT :limit
            """,
            limit=limit,
        )
        return [
            {
                "id": int(r[0]),
                "filename": r[1],
                "source": r[2],
                "width": int(r[3]),
                "height": int(r[4]),
                "is_valid_spice": r[5],
                "predicted_spice": r[6],
                "confidence": float(r[7]) if r[7] is not None else None,
                "created_at": r[8].isoformat(),
            }
            for r in rows
        ]
    finally:
        conn.close()


def check_db_health():
    conn = _connect()
    try:
        conn.run("SELECT 1")
        return True
    finally:
        conn.close()
