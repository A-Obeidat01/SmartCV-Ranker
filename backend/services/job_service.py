from backend.models.schemas import JobInput

CURRENT_JOB = None


def analyze_job(input: JobInput):
    global CURRENT_JOB

    evaluation_weights = {
        "Technical Skills": input.evaluation_weights.technical_skills,
        "Relevant Projects": input.evaluation_weights.relevant_projects,
        "Experience": input.evaluation_weights.experience,
        "Education": input.evaluation_weights.education
    }

    CURRENT_JOB = {
        "job_title": input.job_title,
        "job_description": input.job_description,
        "required_level": input.required_level,
        "evaluation_weights": evaluation_weights,
        "top_n": input.top_n,
        "question_type": input.question_type,
        "questions_count": input.questions_count
    }

    return CURRENT_JOB


def get_current_job():
    return CURRENT_JOB