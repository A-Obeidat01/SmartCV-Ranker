from pydantic import BaseModel
from typing import List

class JobInput(BaseModel):
    job_title: str
    job_description: str
    required_level: str
    top_n: int
    question_type: str
    questions_count: int



class CVBatchInput(BaseModel):
    file_paths: List[str]   # قائمة مسارات ملفات CV