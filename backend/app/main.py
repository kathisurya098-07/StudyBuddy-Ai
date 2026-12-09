import os
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import Database
from app.routers import auth, documents, summarizer, quiz, flashcards, study_planner, pdf_chat, profile

# Configure Logger
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("studybuddy.main")

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    logger.info("Initializing StudyBuddy AI Backend...")
    try:
        Database.connect_db()
    except Exception as e:
        logger.critical(f"Failed to connect to database: {e}")
        
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    yield
    # Shutdown actions
    logger.info("Shutting down StudyBuddy AI Backend...")
    Database.close_db()

app = FastAPI(
    title="StudyBuddy AI API",
    description="Backend API services for Personalized Learning Companion.",
    version="1.0.0",
    lifespan=lifespan,
    redirect_slashes=False,  # Prevent 307 redirects that drop Authorization headers
)

# CORS Middleware Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routers under '/api' prefix
app.include_router(auth.router, prefix="/api")
app.include_router(documents.router, prefix="/api")
app.include_router(summarizer.router, prefix="/api")
app.include_router(quiz.router, prefix="/api")
app.include_router(flashcards.router, prefix="/api")
app.include_router(study_planner.router, prefix="/api")
app.include_router(pdf_chat.router, prefix="/api")
app.include_router(profile.router, prefix="/api")

# Global Exception Handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Global unhandled exception: {exc}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "An unexpected server error occurred. Please try again later."}
    )

@app.get("/")
async def root():
    return {
        "status": "online",
        "app": "StudyBuddy AI Backend API",
        "version": "1.0.0"
    }
