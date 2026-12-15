# DravyaAI — Indigenous Indian Spice Identification

**DravyaAI** is a full-stack computer vision web application built to identify seven indigenous Indian spices from uploaded photographs or live camera captures, store submissions in PostgreSQL, and present botanical origin, characteristics, culinary uses, probability scores, and voice readout.

## Supported Spices
1. **Black Pepper** (*Piper nigrum*)
2. **Green Cardamom** (*Elettaria cardamomum*)
3. **Black Cardamom** (*Amomum subulatum*)
4. **Bay Leaf / Tejpata** (*Cinnamomum tamala*)
5. **Kala Jeera** (*Bunium persicum*)
6. **Turmeric** (*Curcuma longa*)
7. **Long Pepper** (*Piper longum*)

> Non-spice images and everyday foods outside the 7 spice classes are rejected cleanly via confidence, margin, `'other'` probability, and cosine centroid checks.

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Motion, React Router, Web Speech API (Voice Assistant & Dravya AI Guide)
- **Backend:** Flask, Gunicorn, PyTorch (`MobileNetV2` transfer learning on `224 × 224` RGB), Pillow
- **Database:** PostgreSQL (`pg8000` / `dravya_ai` database, `spice_submissions` table)
- **Deployment:** Render (`render.yaml` Blueprint for Managed PostgreSQL, Python Web Service, and Static Site)

## Project Structure
```text
├── backend/
│   ├── app.py                  # Flask REST API (/health, /predict, /submissions)
│   ├── db.py                   # PostgreSQL setup & submission storage
│   ├── spice_model.py          # MobileNetV2 inference & OOD rejection gates
│   ├── download_dataset.py     # Filtered dataset fetcher (7 spices + 'other')
│   ├── train.py                # Two-stage MobileNetV2 training script
│   ├── models/                 # Trained dravya_mobilenetv2.pt checkpoint
│   └── requirements.txt
├── frontend/
│   ├── src/                    # MasalaBoxGate, ClassifierStudio, DravyaAdvisor, pages & assets
│   ├── vite.config.js          # Dev proxy (/api -> 127.0.0.1:5000) & LAN access
│   └── package.json
└── render.yaml                 # Render Blueprint configuration
```

## Local Setup

### 1. Backend (`backend/`)
Ensure PostgreSQL is running locally on port `5432`.

```powershell
cd backend
py -m pip install -r requirements.txt
```

Create `backend/.env` (optional if using default `postgres:postgres`):
```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/dravya_ai
```

Start the Flask server (`http://127.0.0.1:5000`):
```powershell
py app.py
```

### 2. Frontend (`frontend/`)
In a separate terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` (or run `npm run mobile` for mobile Wi-Fi LAN testing on port `5174`).

## Retraining the Model (Optional)
The pre-trained `backend/models/dravya_mobilenetv2.pt` checkpoint is included. To rebuild the dataset and retrain:
```powershell
py backend/download_dataset.py
py backend/train.py
```

## Academic Credits
**Department of Artificial Intelligence & Machine Learning, BTI**  
- **Team:** Prajwal R, S Sneha, Tarun K S, Yashodha M H  
- **Project Guide:** Mrs. Dhivya R, Assistant Professor, Dept. of AI & ML, BTI
