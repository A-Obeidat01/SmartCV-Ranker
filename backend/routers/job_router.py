from fastapi import APIRouter
from backend.models.schemas import JobInput
from backend.services.job_service import analyze_job

router = APIRouter()

@router.post("/job-understanding")
def job_understanding(input: JobInput):
    return analyze_job(input)
