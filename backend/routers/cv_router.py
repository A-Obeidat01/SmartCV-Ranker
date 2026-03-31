from fastapi import APIRouter
from backend.services.cv_service import parse_all_cvs

router = APIRouter()


@router.get("/parse-all-cvs")
def parse_all_cvs_endpoint():
    return {
        "cvs": parse_all_cvs()
    }