# ResumeIQ

ResumeIQ is an AI-powered resume analyzer built with FastAPI, Beanie, MongoDB, React, and Tailwind CSS. It parses resumes, compares them against job descriptions, scores ATS fit, highlights missing skills, and generates actionable suggestions using Gemini AI.

## Tech Stack

- Backend: Python 3.11, FastAPI, Motor, Beanie, MongoDB, JWT, passlib, spaCy, scikit-learn, sentence-transformers, NLTK, Gemini, Cloudinary
- Frontend: React 18, Vite, Tailwind CSS v3, React Router v6, Axios, React Hook Form, Zod, Zustand, Recharts, React Dropzone, React Hot Toast, jsPDF, Lucide React

## Backend Setup

1. Create and activate a Python 3.11 virtual environment inside `backend/`.
2. Install dependencies:

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and provide real values for:
   - `MONGODB_URL`
   - `DB_NAME`
   - `JWT_SECRET_KEY`
   - `GEMINI_API_KEY`
   - `CLOUDINARY_CLOUD_NAME`
   - `CLOUDINARY_API_KEY`
   - `CLOUDINARY_API_SECRET`
   - `FRONTEND_URL`

4. Start the backend:

```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Frontend Setup

1. Install dependencies:

```powershell
cd frontend
npm install
```

2. Copy `.env.example` to `.env` and set:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

3. Start the frontend:

```powershell
cd frontend
npm run dev
```

## Key Features

- JWT auth with signup, login, refresh, logout, and profile APIs
- Resume upload for PDF and DOCX with server-side MIME validation
- Resume parsing for contact info, sections, skills, projects, education, and certifications
- ATS analysis with skills score, keyword score, semantic similarity, section completeness, and action verb scoring
- Gemini-powered suggestions, interview questions, and cover letter generation with fallback behavior
- Resume vault, JD library, analysis history, score trend charts, and downloadable PDF reports

## Verified During Build

- Backend app import succeeded
- Frontend production build succeeded
- Backend `/health` endpoint served successfully
- Auth signup flow succeeded through an in-process API test

## Notes

- If `en_core_web_sm` is missing, install it in the backend virtual environment.
- If Gemini or Cloudinary credentials are not configured, the app uses safe fallback behavior for local development.
- If port `8000` is already in use locally, start the backend on a different port and update `VITE_API_URL` accordingly.
