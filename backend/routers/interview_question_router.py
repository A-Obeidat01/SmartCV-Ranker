from fastapi import APIRouter
from backend.services.interview_question_service import generate_interview_questions

router = APIRouter()


@router.post("/generate-interview-questions")
def generate_interview_questions_endpoint():
    """
    Generate personalized interview questions for top ranked candidates.
    No user input needed here.
    """
    return generate_interview_questions()