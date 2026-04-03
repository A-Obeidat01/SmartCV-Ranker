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

    # استخراج الـ Score و Why Selected و Weak Areas من نص التقييم
    ranked = []
    for candidate in candidates:
        evaluation_text = candidate["evaluation"]
        score = 0
        why_selected = []
        weak_areas = []

        current_section = None

        for line in evaluation_text.splitlines():
            cleaned_line = line.replace("*", "").strip()

            # استخراج السكور النهائي فقط
            if cleaned_line.lower().startswith("score:"):
                try:
                    score_text = cleaned_line.split(":", 1)[1].strip()
                    score_text = score_text.split("/")[0].strip()
                    score = int(float(score_text))
                except Exception:
                    pass
                continue

            # بداية قسم why selected
            if cleaned_line.lower().startswith("why selected:"):
                current_section = "why_selected"

                # لو النص موجود بنفس السطر بعد :
                inline_text = cleaned_line.split(":", 1)[1].strip()
                if inline_text:
                    why_selected.append(inline_text)

                continue

            # بداية قسم weak areas
            if cleaned_line.lower().startswith("weak areas:"):
                current_section = "weak_areas"

                # لو النص موجود بنفس السطر بعد :
                inline_text = cleaned_line.split(":", 1)[1].strip()
                if inline_text:
                    weak_areas.append(inline_text)

                continue

            # إذا دخلنا على عنوان قسم جديد نوقف القسم الحالي
            if cleaned_line.endswith(":"):
                current_section = None
                continue

            # بوليت بوينت
            if cleaned_line.startswith("-"):
                item = cleaned_line[1:].strip()

                if current_section == "why_selected" and item:
                    why_selected.append(item)

                elif current_section == "weak_areas" and item:
                    weak_areas.append(item)

                continue

            # لو الموديل رجع سطر عادي بدون - تحت نفس القسم
            if cleaned_line:
                if current_section == "why_selected":
                    why_selected.append(cleaned_line)

                elif current_section == "weak_areas":
                    weak_areas.append(cleaned_line)

        ranked.append({
            "file": candidate["file"],
            "score": score,
            "why_selected": why_selected[:3],
            "weak_areas": weak_areas[:3],
            "evaluation": evaluation_text
        })

    # ترتيب تنازلي حسب الـ Score
    ranked_sorted = sorted(ranked, key=lambda x: x["score"], reverse=True)

    return {
        "job_title": evaluation_results.get("job_title"),
        "required_level": evaluation_results.get("required_level"),
        "ranked_candidates": ranked_sorted
    }