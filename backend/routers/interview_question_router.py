from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.services.interview_question_service import generate_interview_questions
from backend.services.job_service import get_job_by_id
from backend.dependencies import get_db

router = APIRouter()


@router.post("/generate-interview-questions/{job_id}")
def generate_interview_questions_endpoint(job_id: int, db: Session = Depends(get_db)):
    job = get_job_by_id(job_id, db)

    if not job:
        return {"error": "Job not found"}

    return generate_interview_questions(job)