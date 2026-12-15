import io
import os
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image, UnidentifiedImageError

from db import check_db_health, init_db, insert_submission, list_recent_submissions
from spice_model import (
    ALLOWED_SPICES,
    analyze_submission_from_db,
    is_trained_model_loaded,
)

load_dotenv()

app = Flask(__name__)
CORS(app)

_db_initialized = False


def ensure_db_ready():
    global _db_initialized
    if not _db_initialized:
        init_db()
        _db_initialized = True


@app.route("/health", methods=["GET"])
def health():
    try:
        ensure_db_ready()
        check_db_health()
        return (
            jsonify(
                {
                    "ok": True,
                    "database": "postgresql connected",
                    "trained_model_loaded": is_trained_model_loaded(),
                    "allowed_spices": sorted(ALLOWED_SPICES),
                }
            ),
            200,
        )
    except Exception as exc:
        return (
            jsonify(
                {
                    "ok": False,
                    "database": "unavailable",
                    "error": str(exc),
                }
            ),
            503,
        )


@app.route("/submissions", methods=["GET"])
def submissions():
    try:
        ensure_db_ready()
        return jsonify({"items": list_recent_submissions(limit=12)}), 200
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


@app.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return (
            jsonify(
                {
                    "found": False,
                    "message": "Please scan or upload a valid spice.",
                }
            ),
            400,
        )

    uploaded = request.files["image"]
    if not uploaded or not uploaded.filename:
        return (
            jsonify(
                {
                    "found": False,
                    "message": "Please scan or upload a valid spice.",
                }
            ),
            400,
        )

    raw_bytes = uploaded.read()
    if not raw_bytes:
        return (
            jsonify(
                {
                    "found": False,
                    "message": "Please scan or upload a valid spice.",
                }
            ),
            400,
        )

    try:
        img = Image.open(io.BytesIO(raw_bytes))
        img.verify()
        img = Image.open(io.BytesIO(raw_bytes))
        width, height = img.size
    except (UnidentifiedImageError, Exception):
        return (
            jsonify(
                {
                    "found": False,
                    "message": "Please scan or upload a valid spice.",
                }
            ),
            400,
        )

    source = request.form.get("source", "upload")
    mime_type = uploaded.mimetype or "image/jpeg"

    try:
        ensure_db_ready()
        stored = insert_submission(
            filename=uploaded.filename,
            source=source,
            mime_type=mime_type,
            image_bytes=raw_bytes,
            width=width,
            height=height,
        )
        result = analyze_submission_from_db(stored["id"])
    except Exception as exc:
        return (
            jsonify(
                {
                    "found": False,
                    "message": f"PostgreSQL database is unavailable: {exc}",
                }
            ),
            503,
        )

    if not result.get("found"):
        return jsonify(result), 422

    return jsonify(result), 200


if __name__ == "__main__":
    try:
        ensure_db_ready()
        print("PostgreSQL initialized successfully.")
    except Exception as err:
        print(f"Warning: PostgreSQL not reachable on startup ({err}).")
        print("Start PostgreSQL via 'docker compose up -d' or check DATABASE_URL.")

    host = os.getenv("FLASK_HOST", "0.0.0.0")
    port = int(os.getenv("FLASK_PORT", "5000"))
    app.run(host=host, port=port, debug=True)
