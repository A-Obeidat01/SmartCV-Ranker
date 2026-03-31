import ollama
from backend.services.cv_service import parse_all_cvs


def analyze_cv(cv_text: str, job_title: str, job_description: str, required_level: str):
    prompt = f"""
    You are an expert HR evaluator.
    Compare the following candidate CV against the job requirements.

    Job Title:
    {job_title}

    Job Description:
    {job_description}

    Required Level:
    {required_level}

    Candidate CV:
    {cv_text}

    Tasks:
    1. Identify matching skills and experiences.
    2. Highlight missing or weak areas.
    3. Provide a score from 0 to 100 based on overall fit.
    4. Give a short explanation of the score.

    Return the results in a structured format:
    - Score
    - Matching Skills
    - Missing Skills
    - Explanation
    """
    response = ollama.chat(
        model="llama3.2:3b",
        messages=[{"role": "user", "content": prompt}]
    )
    return response["message"]["content"]


def evaluate_candidates_with_llm(job_data: dict):
    cvs = parse_all_cvs()
    results = []

    for cv in cvs:
        cv_text = cv.get("raw_text", "")
        evaluation = analyze_cv(
            cv_text=cv_text,
            job_title=job_data.get("job_title", ""),
            job_description=job_data.get("job_description", ""),
            required_level=job_data.get("required_level", "")
        )

        results.append({
            "file": cv.get("file"),
            "evaluation": evaluation
        })

    return {
        "job_title": job_data.get("job_title"),
        "job_description": job_data.get("job_description"),
        "required_level": job_data.get("required_level"),
        "candidates": results
    }