from fastapi import APIRouter, UploadFile, File
import os

router = APIRouter()

BASE_UPLOAD_DIR = "backend/uploads"
os.makedirs(BASE_UPLOAD_DIR, exist_ok=True)


@router.post("/upload-cvs/{job_id}")
async def upload_cvs(job_id: int, files: list[UploadFile] = File(...)):
    job_dir = os.path.join(BASE_UPLOAD_DIR, f"job_{job_id}")
    os.makedirs(job_dir, exist_ok=True)

    saved_files = []

    for file in files:
        file_path = os.path.join(job_dir, file.filename)
        contents = await file.read()

        with open(file_path, "wb") as f:
            f.write(contents)

        saved_files.append(file_path)

    return {
        "message": f"Uploaded {len(saved_files)} files successfully",
        "files": saved_files
    }