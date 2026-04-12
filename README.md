# ResumeIQ

ResumeIQ is an AI-powered resume analyzer built with FastAPI, Beanie, MongoDB, React, and Tailwind CSS. It parses resumes, compares them against job descriptions, scores ATS fit, highlights missing skills, and generates actionable suggestions using Gemini AI.

## Tech Stack

* Backend: Python 3.11, FastAPI, Motor, Beanie, MongoDB, JWT, passlib, spaCy, scikit-learn, sentence-transformers, NLTK, Gemini, Cloudinary
* Frontend: React 18, Vite, Tailwind CSS v3, React Router v6, Axios, React Hook Form, Zod, Zustand, Recharts, React Dropzone, React Hot Toast, jsPDF, Lucide React

## Backend Setup

1. Create and activate a Python 3.11 virtual environment inside `backend/`.

2. Install dependencies:

```bash
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and provide real values for:

* MONGODB_URL
* DB_NAME
* JWT_SECRET_KEY
* GEMINI_API_KEY
* CLOUDINARY_CLOUD_NAME
* CLOUDINARY_API_KEY
* CLOUDINARY_API_SECRET
* FRONTEND_URL

4. Start the backend:

```bash
cd backend
.\.venv\Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Frontend Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Copy `.env.example` to `.env` and set:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

3. Start the frontend:

```bash
cd frontend
npm run dev
```

## Key Features

* JWT authentication (signup, login, refresh, logout, profile)
* Resume upload (PDF/DOCX with validation)
* Resume parsing (skills, education, projects, certifications)
* ATS scoring (skills, keywords, semantic similarity, sections)
* Gemini AI suggestions, interview questions, cover letters
* Resume vault, JD library, analytics dashboard, PDF reports

## Notes

* Install `en_core_web_sm` if missing
* Gemini/Cloudinary fallback works without API keys
* Change port if 8000 is already in use
