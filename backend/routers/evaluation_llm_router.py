from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.services.job_service import get_job_by_id
from backend.services.evaluation_llm_services import evaluate_candidates_with_llm
from backend.dependencies import get_db

router = APIRouter()


@router.post("/evaluate-candidates-llm/{job_id}")
def evaluate_candidates_llm(job_id: int, db: Session = Depends(get_db)):
    job = get_job_by_id(job_id, db)

    if not job:
        return {
            "error": "Job not found"
        }

    return evaluate_candidates_with_llm(job)