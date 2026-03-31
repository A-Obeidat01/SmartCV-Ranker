from backend.services.evaluation_llm_services import evaluate_candidates_with_llm
from backend.services.job_service import get_current_job


def rank_candidates_with_llm():
    # جلب الوظيفة الحالية المخزنة
    job = get_current_job()

    if not job:
        return {
            "error": "No job found. Please create a job first via /jobs/job-understanding."
        }

    # تقييم جميع الـ CVs بناءً على الوظيفة المخزنة
    evaluation_results = evaluate_candidates_with_llm(job)
    candidates = evaluation_results["candidates"]

    # استخراج الـ Score من نص التقييم
    ranked = []
    for candidate in candidates:
        evaluation_text = candidate["evaluation"]
        score = 0

        for line in evaluation_text.splitlines():
            if "Score" in line:
                try:
                    cleaned_line = line.replace("*", "").strip()
                    score_text = cleaned_line.split(":")[1].strip().split("/")[0]
                    score = int(score_text)
                except Exception:
                    pass

        ranked.append({
            "file": candidate["file"],
            "score": score,
            "evaluation": evaluation_text
        })

    # ترتيب تنازلي حسب الـ Score
    ranked_sorted = sorted(ranked, key=lambda x: x["score"], reverse=True)

    return {
        "job_title": evaluation_results.get("job_title"),
        "required_level": evaluation_results.get("required_level"),
        "ranked_candidates": ranked_sorted
    }