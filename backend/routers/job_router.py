from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.models.schemas import JobInput
from backend.services.job_service import analyze_job
from backend.dependencies import get_db

router = APIRouter()


@router.post("/job-understanding")
def job_understanding(input: JobInput, db: Session = Depends(get_db)):
    return analyze_job(input, db)