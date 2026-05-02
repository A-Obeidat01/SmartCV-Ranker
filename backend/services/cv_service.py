import os
import PyPDF2
import pytesseract
from PIL import Image

UPLOAD_DIR = "backend/uploads"

PDF_EXTENSIONS = {".pdf"}
IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".bmp", ".tiff", ".webp"}


def parse_single_cv(file_path: str):
    extracted_text = ""

    try:
        _, ext = os.path.splitext(file_path)
        ext = ext.lower()

        if ext in PDF_EXTENSIONS:
            with open(file_path, "rb") as pdf_file:
                reader = PyPDF2.PdfReader(pdf_file)
                for page in reader.pages:
                    extracted_text += page.extract_text() or ""

        elif ext in IMAGE_EXTENSIONS:
            img = Image.open(file_path)
            extracted_text = pytesseract.image_to_string(img)

        else:
            return {"error": f"Unsupported file type: {ext}"}

    except Exception as e:
        return {"error": f"Failed to parse {file_path}: {str(e)}"}

    return {
        "file": os.path.basename(file_path),
        "raw_text": extracted_text
    }


def parse_all_cvs(job_id: int):
    results = []

    job_dir = os.path.join(UPLOAD_DIR, f"job_{job_id}")

    if not os.path.exists(job_dir):
        return []

    for filename in os.listdir(job_dir):
        file_path = os.path.join(job_dir, filename)
        results.append(parse_single_cv(file_path))

    return results