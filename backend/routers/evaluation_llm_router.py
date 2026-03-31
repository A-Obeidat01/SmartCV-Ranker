from fastapi import APIRouter
from backend.services.job_service import get_current_job
from backend.services.evaluation_llm_services import evaluate_candidates_with_llm

router = APIRouter()


@router.post("/evaluate-candidates-llm")
def evaluate_candidates_llm():
    job = get_current_job()

    if not job:
        return {
            "error": "No job found. Please create a job first via /jobs/job-understanding."
        }

    return evaluate_candidates_with_llm(job)