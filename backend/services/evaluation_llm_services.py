import ollama
from backend.services.cv_service import parse_all_cvs


def analyze_cv(
    cv_text: str,
    job_title: str,
    job_description: str,
    required_level: str,
    evaluation_weights: dict
):
    prompt = f"""
You are an expert HR evaluator.

Your task is to evaluate how well the candidate CV matches the job requirements.

Important evaluation rules:
1. Be strict and realistic.
2. Do not reward general technical strength if it does not match the actual job role.
3. If the candidate's background is in a different field than the job, reduce the score clearly.
4. If important required skills are missing, reduce the score significantly.
5. A candidate should NOT receive a high score unless their experience, projects, and skills clearly match the job description.
6. Do not add introductions, comments, markdown formatting, or extra explanations outside the required format.
7. Keep all bullet points short and direct.
8. Use maximum:
   - 3 bullet points for Matching Skills
   - 3 bullet points for Missing Skills
   - 3 bullet points for Why Selected
   - 3 bullet points for Weak Areas
9. Each bullet point must be short, clear, and no longer than 12 words.
10. Return the result in the exact format below only.

Job Title:
{job_title}

Job Description:
{job_description}

Required Level:
{required_level}

Evaluation Weights:
- Technical Skills: {evaluation_weights.get("Technical Skills", 0)}%
- Relevant Projects: {evaluation_weights.get("Relevant Projects", 0)}%
- Experience: {evaluation_weights.get("Experience", 0)}%
- Education: {evaluation_weights.get("Education", 0)}%

Candidate CV:
{cv_text}

Evaluate:
1. Technical Skills using the given weight.
2. Relevant Projects using the given weight.
3. Experience using the given weight.
4. Education using the given weight.
5. Calculate a final score from 0 to 100.
6. Be strict when the CV domain does not match the job domain.
7. Focus on job-relevant matching, not general technical talent.

Return exactly in this format and nothing else:

Score: <number>
Technical Skills Score: <number>
Relevant Projects Score: <number>
Experience Score: <number>
Education Score: <number>

Matching Skills:
- ...
- ...
- ...

Missing Skills:
- ...
- ...
- ...

Why Selected:
- ...
- ...
- ...

Weak Areas:
- ...
- ...
- ...
"""

    response = ollama.chat(
        model="llama3.2:3b",
        messages=[{"role": "user", "content": prompt}]
    )

    return response["message"]["content"]


def evaluate_candidates_with_llm(job_data: dict):
    cvs = parse_all_cvs(job_data["id"])
    results = []

    for cv in cvs:
        cv_text = cv.get("raw_text", "")

        evaluation = analyze_cv(
            cv_text=cv_text,
            job_title=job_data.get("job_title", ""),
            job_description=job_data.get("job_description", ""),
            required_level=job_data.get("required_level", ""),
            evaluation_weights=job_data.get("evaluation_weights", {})
        )

        results.append({
            "file": cv.get("file"),
            "evaluation": evaluation
        })

    return {
        "job_title": job_data.get("job_title"),
        "job_description": job_data.get("job_description"),
        "required_level": job_data.get("required_level"),
        "evaluation_weights": job_data.get("evaluation_weights"),
        "candidates": results
    }