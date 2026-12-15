# DravyaAI Backend (Flask + PostgreSQL + Spice Model)

Simple Flask backend for **DravyaAI**.

## Flow

1. Receives a spice photograph (`POST /predict`) from `frontend/src/identify_spice.jsx`.
2. Stores the image bytes and metadata in PostgreSQL (`spice_submissions` table).
3. Validates whether the image is a real spice and classifies it across the 7 indigenous spice classes (`spice_model.py` / `model.ipynb`).
4. Returns the detected spice details (or `"Please scan or upload a valid spice."` if invalid) to `frontend/src/responce.jsx`.

## Quick Start

1. Start PostgreSQL:
   ```powershell
   docker compose up -d
   ```
   *(Or point `DATABASE_URL` in `.env` to an existing PostgreSQL instance.)*

2. Install dependencies:
   ```powershell
   python -m pip install -r requirements.txt
   ```

3. Run Flask:
   ```powershell
   python app.py
   ```

The API runs at `http://127.0.0.1:5000`.
