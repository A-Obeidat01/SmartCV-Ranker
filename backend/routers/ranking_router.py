from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.services.ranking_service import rank_candidates_with_llm
from backend.services.job_service import get_job_by_id
from backend.dependencies import get_db

router = APIRouter()


@router.post("/rank-candidates-llm/{job_id}")
def rank_candidates_llm(job_id: int, db: Session = Depends(get_db)):
    job = get_job_by_id(job_id, db)

    if not job:
        return {"error": "Job not found"}

    return rank_candidates_with_llm(job)