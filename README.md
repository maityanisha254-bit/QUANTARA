# QUANTARA — Fresh Project

**Where Data Meets Market Intelligence.**

A clean full-stack foundation for an Indian equity-market research platform.

## Architecture

- `frontend/` — React + TypeScript + Vite
- `backend/` — Python + FastAPI
- `ml/` — reserved for data science and model experiments
- `docs/` — project and API notes

The dashboard currently uses clearly labelled **demo data**. It does not claim to display live NSE prices or real model predictions.

## Requirements

- Node.js (LTS)
- Python 3.11+
- VS Code

## Run the backend (PowerShell)

Open a terminal:

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend:
- API root: http://127.0.0.1:8000/
- Health: http://127.0.0.1:8000/api/health
- API docs: http://127.0.0.1:8000/docs

## Run the frontend

Open a **second** terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL Vite prints (normally http://localhost:5173).

## Environment

The frontend calls the backend at `http://127.0.0.1:8000` by default.
To override it, create `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

## Next engineering milestones

1. Verify local frontend/backend connection.
2. Design and implement database schema (PostgreSQL).
3. Choose a permitted market-data vendor and audit NSE coverage/licensing.
4. Build ingestion, corporate-action adjustment, and data-quality checks.
5. Engineer leakage-safe features and time-series validation.
6. Train baseline models and compare against simple benchmarks.
7. Add walk-forward evaluation, risk metrics, monitoring, and deployment.

**Important:** Forecasts are uncertain. This is a research/education project, not investment advice or an automated trading system.
