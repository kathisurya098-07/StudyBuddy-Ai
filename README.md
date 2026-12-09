# 🎓 StudyBuddy AI — Personalized Learning Companion

An AI-powered SaaS platform that helps students study smarter. Upload PDFs, chat with your materials, generate quizzes, create flashcards, and build personalized study schedules — all powered by **Google Gemini 1.5 Flash**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📄 PDF Upload & Management | Upload, rename, delete study PDFs (up to 10MB) |
| 📝 AI Summarization | Short, detailed, bullet-point, or exam-notes summaries |
| 🧠 Quiz Generator | MCQ, True/False, Short Answer with timer & scoring |
| 🃏 Flashcard Creator | AI-generated 3D-flip flashcard decks |
| 💬 PDF Chat (RAG) | Ask questions; answers grounded in your document |
| 📅 Study Planner | Personalized weekly schedules with priority topics |
| 👤 Profile & Settings | Account management, password change, preferences |

---

## 🗂️ Project Structure

```
StudyBuddy-AI/
├── backend/               # FastAPI Python backend
│   ├── app/
│   │   ├── routers/       # API route handlers
│   │   ├── services/      # AI, PDF, Auth, RAG logic
│   │   ├── models/        # MongoDB document models
│   │   ├── schemas/       # Pydantic request/response schemas
│   │   ├── middleware/    # JWT auth dependency
│   │   ├── config.py      # Settings via pydantic-settings
│   │   ├── database.py    # Motor async MongoDB client
│   │   └── main.py        # FastAPI app entry point
│   ├── .env               # Local environment variables
│   └── requirements.txt
└── frontend/              # React 18 + Vite + Tailwind CSS
    ├── src/
│   │   ├── api/           # Axios client with interceptors
│   │   ├── components/    # Reusable UI components
│   │   ├── context/       # AuthContext (global auth state)
│   │   ├── hooks/         # useAuth, useLocalStorage
│   │   ├── pages/         # All application pages
│   │   └── utils/         # Validators, formatters
    ├── .env               # Vite environment variables
    └── index.html
```

---

## 🚀 Quick Start

### Prerequisites
- **Python** 3.11+
- **Node.js** 18+
- **MongoDB** running locally (or Atlas connection string)
- **Google Gemini API Key** — get one free at [aistudio.google.com](https://aistudio.google.com)

---

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Edit .env and add your GEMINI_API_KEY
# GEMINI_API_KEY=your-key-here

# Start the server
uvicorn app.main:app --reload --port 8000
```

Backend runs at: **http://localhost:8000**  
Swagger docs at: **http://localhost:8000/docs**

---

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: **http://localhost:5173**

---

## 🔑 Environment Variables

### Backend (`backend/.env`)
| Variable | Description | Default |
|---|---|---|
| `MONGODB_URL` | MongoDB connection string | `mongodb://localhost:27017/studybuddy` |
| `JWT_SECRET` | Secret key for JWT signing | *(required — change this!)* |
| `GEMINI_API_KEY` | Google Gemini API key | *(required)* |
| `UPLOAD_DIR` | Directory for PDF storage | `./uploads` |
| `MAX_FILE_SIZE_MB` | Max upload size | `10` |
| `ALLOWED_ORIGINS` | CORS allowed origins | `http://localhost:5173` |

### Frontend (`frontend/.env`)
| Variable | Description |
|---|---|
| `VITE_API_BASE_URL` | Backend API base URL |

---

## 🏗️ Tech Stack

**Backend**: FastAPI · Motor (async MongoDB) · PyMuPDF · Google GenAI SDK · python-jose · passlib/bcrypt · Pydantic v2

**Frontend**: React 18 · Vite · Tailwind CSS v3 · React Router v6 · Axios · Inter font (Google Fonts)

**Database**: MongoDB

**AI**: Groq

---

## 📝 License

MIT — feel free to use, modify, and distribute.
