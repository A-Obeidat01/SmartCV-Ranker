from backend.models.schemas import JobInput

CURRENT_JOB = None


def analyze_job(input: JobInput):
    global CURRENT_JOB

    keywords = ["Python", "SQL", "Docker", "FastAPI", "NLP", "OCR"]
    required_skills = [kw for kw in keywords if kw.lower() in input.job_description.lower()]

    evaluation_weights = {
        "Technical Skills": 40,
        "Relevant Projects": 25,
        "Experience": 20,
        "Education": 15
    }

    CURRENT_JOB = {
        "job_title": input.job_title,
        "job_description": input.job_description,
        "required_skills": required_skills,
        "required_level": input.required_level,
        "evaluation_weights": evaluation_weights,
        "top_n": input.top_n,
        "question_type": input.question_type,
        "questions_count": input.questions_count
    }

    return CURRENT_JOB


def get_current_job():
    return CURRENT_JOB