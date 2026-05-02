from backend.models.schemas import JobInput
from backend.models.db_models import Job

CURRENT_JOB = None





def get_job_by_id(job_id: int, db):
    job = db.query(Job).filter(Job.id == job_id).first()

    if not job:
        return None

    return {
        "id": job.id,
        "job_title": job.job_title,
        "job_description": job.job_description,
        "required_level": job.required_level,
        "evaluation_weights": {
            "Technical Skills": job.technical_skills,
            "Relevant Projects": job.relevant_projects,
            "Experience": job.experience,
            "Education": job.education
        },
        "top_n": job.top_n,
        "question_type": job.question_type,
        "questions_count": job.questions_count
    }


def analyze_job(input: JobInput, db):
    global CURRENT_JOB

    evaluation_weights = {
        "Technical Skills": input.evaluation_weights.technical_skills,
        "Relevant Projects": input.evaluation_weights.relevant_projects,
        "Experience": input.evaluation_weights.experience,
        "Education": input.evaluation_weights.education
    }

    job = Job(
        job_title=input.job_title,
        job_description=input.job_description,
        required_level=input.required_level,
        top_n=input.top_n,
        question_type=input.question_type,
        questions_count=input.questions_count,
        technical_skills=input.evaluation_weights.technical_skills,
        relevant_projects=input.evaluation_weights.relevant_projects,
        experience=input.evaluation_weights.experience,
        education=input.evaluation_weights.education
    )

    db.add(job)
    db.commit()
    db.refresh(job)

    CURRENT_JOB = {
        "id": job.id,
        "job_title": job.job_title,
        "job_description": job.job_description,
        "required_level": job.required_level,
        "evaluation_weights": evaluation_weights,
        "top_n": job.top_n,
        "question_type": job.question_type,
        "questions_count": job.questions_count
    }

    return CURRENT_JOB


def get_current_job():
    return CURRENT_JOB