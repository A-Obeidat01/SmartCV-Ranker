from pydantic import BaseModel
from typing import List


class EvaluationWeights(BaseModel):
    technical_skills: int
    relevant_projects: int
    experience: int
    education: int


class JobInput(BaseModel):
    job_title: str
    job_description: str
    required_level: str
    top_n: int
    question_type: str
    questions_count: int
    evaluation_weights: EvaluationWeights


class CVBatchInput(BaseModel):
    file_paths: List[str]   # قائمة مسارات ملفات CV