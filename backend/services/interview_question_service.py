import ollama
from backend.services.job_service import get_current_job
from backend.services.cv_service import parse_all_cvs
from backend.services.ranking_service import rank_candidates_with_llm


def parse_questions_text(questions_text: str) -> list:
    questions = []

    for line in questions_text.splitlines():
        line = line.strip()

        if not line:
            continue

        if line[0].isdigit():
            if ". " in line:
                line = line.split(". ", 1)[1].strip()
            elif ") " in line:
                line = line.split(") ", 1)[1].strip()

        if line:
            questions.append(line)

    return questions


def generate_questions_for_candidate(
    cv_text: str,
    evaluation_text: str,
    job_title: str,
    job_description: str,
    required_level: str,
    question_type: str,
    questions_count: int
):
    prompt = f"""
    You are an expert HR interviewer and technical evaluator.

    Generate personalized interview questions for this candidate based on:
    - Job Title
    - Job Description
    - Required Level
    - Candidate CV
    - Candidate Evaluation Result

    Job Title:
    {job_title}

    Job Description:
    {job_description}

    Required Level:
    {required_level}

    Question Type:
    {question_type}

    Number of Questions:
    {questions_count}

    Candidate CV:
    {cv_text}

    Candidate Evaluation:
    {evaluation_text}

    Instructions:
    1. Generate exactly {questions_count} interview questions.
    2. Make the questions personalized to this candidate.
    3. Base the questions on the candidate's actual skills and experiences from the CV.
    4. Focus mainly on the required skills and requirements from the job description that are weak, missing, or insufficient in the candidate evaluation.
    5. If the candidate is missing an important required skill, generate questions that test whether the candidate actually knows it.
    6. Prioritize weak areas over strong areas when generating the questions.
    5. Adjust the difficulty based on the required level:
       - Junior: basic understanding and practical application
       - Mid: moderate depth and applied problem solving
       - Senior: advanced technical depth, architecture, decisions, and real-world scenarios
    6. Follow the requested question type: {question_type}
    7. Return only the questions as a numbered list.
    """

    response = ollama.chat(
        model="llama3.2:3b",
        messages=[{"role": "user", "content": prompt}]
    )

    questions_text = response["message"]["content"]
    return parse_questions_text(questions_text)


def generate_interview_questions():
    job = get_current_job()

    if not job:
        return {
            "error": "No job found. Please create a job first via /jobs/job-understanding."
        }

    ranking_results = rank_candidates_with_llm()
    ranked_candidates = ranking_results.get("ranked_candidates", [])

    if not ranked_candidates:
        return {
            "error": "No ranked candidates found. Please evaluate and rank candidates first."
        }

    top_n = job.get("top_n", 0)
    selected_candidates = ranked_candidates[:top_n]

    parsed_cvs = parse_all_cvs()
    cv_map = {}

    for cv in parsed_cvs:
        file_name = cv.get("file")
        raw_text = cv.get("raw_text", "")
        cv_map[file_name] = raw_text

    results = []

    for candidate in selected_candidates:
        file_name = candidate.get("file")
        evaluation_text = candidate.get("evaluation", "")
        cv_text = cv_map.get(file_name, "")

        questions = generate_questions_for_candidate(
            cv_text=cv_text,
            evaluation_text=evaluation_text,
            job_title=job.get("job_title", ""),
            job_description=job.get("job_description", ""),
            required_level=job.get("required_level", ""),
            question_type=job.get("question_type", ""),
            questions_count=job.get("questions_count", 0)
        )

        results.append({
            "file": file_name,
            "score": candidate.get("score", 0),
            "questions": questions
        })

    return {
        "job_title": job.get("job_title"),
        "required_level": job.get("required_level"),
        "question_type": job.get("question_type"),
        "questions_count": job.get("questions_count"),
        "top_n": job.get("top_n"),
        "interview_questions": results
    }