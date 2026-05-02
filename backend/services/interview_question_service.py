import ollama
import re
from backend.services.job_service import get_current_job
from backend.services.cv_service import parse_all_cvs
from backend.services.ranking_service import rank_candidates_with_llm


def parse_questions_text(questions_text: str) -> list:
    questions = []

    # نحذف أي سطر افتتاحي واضح
    lines = questions_text.splitlines()

    current_question = ""

    for raw_line in lines:
        line = raw_line.strip()

        if not line:
            continue

        # إذا بدأ سؤال جديد: 1. أو 1)
        if re.match(r"^\d+[\.\)]\s+", line):
            # خزّن السؤال السابق
            if current_question:
                cleaned = current_question.strip()
                if cleaned:
                    questions.append(cleaned)

            # ابدأ سؤال جديد بدون الرقم
            current_question = re.sub(r"^\d+[\.\)]\s+", "", line).strip()
            continue

        # تجاهل مقدمات أو شروحات مش أسئلة
        lower_line = line.lower()
        if (
            lower_line.startswith("here are")
            or lower_line.startswith("personalized interview questions")
            or lower_line.startswith("interview questions")
        ):
            continue

        # تجاهل الشروحات بين أقواس
        if line.startswith("(") and line.endswith(")"):
            continue

        # إذا السطر تابع لنفس السؤال، كمّله
        if current_question:
            current_question += " " + line

    # أضف آخر سؤال
    if current_question:
        cleaned = current_question.strip()
        if cleaned:
            questions.append(cleaned)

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
7. Adjust the difficulty based on the required level:
   - Junior: basic understanding and practical application
   - Mid: moderate depth and applied problem solving
   - Senior: advanced technical depth, architecture, decisions, and real-world scenarios
8. Follow the requested question type: {question_type}
9. Return only the questions.
10. Do not return explanations.
11. Do not return introductions.
12. Do not return notes in parentheses.
13. Do not return headings.
14. Return the output as a numbered list only.

Correct format example:
1. First question?
2. Second question?
3. Third question?
"""

    response = ollama.chat(
        model="llama3.2:3b",
        messages=[{"role": "user", "content": prompt}]
    )

    questions_text = response["message"]["content"]
    return parse_questions_text(questions_text)


def generate_interview_questions(job_data: dict):

    if not job_data:
        return {
            "error": "No job found. Please create a job first via /jobs/job-understanding."
        }

    ranking_results = rank_candidates_with_llm(job_data)
    ranked_candidates = ranking_results.get("ranked_candidates", [])

    if not ranked_candidates:
        return {
            "error": "No ranked candidates found. Please evaluate and rank candidates first."
        }

    top_n = job_data.get("top_n", 0)
    selected_candidates = ranked_candidates[:top_n]

    parsed_cvs = parse_all_cvs(job_data["id"])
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
            job_title=job_data.get("job_title", ""),
            job_description=job_data.get("job_description", ""),
            required_level=job_data.get("required_level", ""),
            question_type=job_data.get("question_type", ""),
            questions_count=job_data.get("questions_count", 0)
        )

        results.append({
            "file": file_name,
            "score": candidate.get("score", 0),
            "questions": questions
        })

    return {
        "job_title": job_data.get("job_title"),
        "required_level": job_data.get("required_level"),
        "question_type": job_data.get("question_type"),
        "questions_count": job_data.get("questions_count"),
        "top_n": job_data.get("top_n"),
        "interview_questions": results
    }