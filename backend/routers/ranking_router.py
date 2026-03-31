from fastapi import APIRouter
from backend.services.ranking_service import rank_candidates_with_llm

router = APIRouter()

@router.post("/rank-candidates-llm")
def rank_candidates_llm():
    """
    Rank all evaluated candidates based on the current job requirements.
    No user input needed here.
    """
    return rank_candidates_with_llm()
