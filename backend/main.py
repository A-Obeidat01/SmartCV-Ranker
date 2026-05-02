from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.database import Base, engine
from backend.models import db_models

from backend.routers import (
    job_router,
    cv_router,
    upload_router,
    ranking_router,
    evaluation_llm_router,
    interview_question_router,
)

Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# إضافة الراوترات
app.include_router(job_router.router, prefix="/jobs", tags=["Jobs"])
app.include_router(cv_router.router, prefix="/cvs", tags=["CVs"])
app.include_router(upload_router.router, prefix="/upload", tags=["Upload"])
app.include_router(ranking_router.router, prefix="/ranking", tags=["Ranking"])
app.include_router(evaluation_llm_router.router, prefix="/evaluation-llm", tags=["Evaluation LLM"])
app.include_router(interview_question_router.router, prefix="/interview-questions", tags=["Interview Questions"])