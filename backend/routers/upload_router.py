from fastapi import APIRouter, UploadFile, File
import os

UPLOAD_DIR = "backend/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

router = APIRouter()

@router.post("/upload-cvs")
async def upload_cvs(files: list[UploadFile] = File(...)):
    saved_files = []
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        contents = await file.read()
        with open(file_path, "wb") as f:
            f.write(contents)
        saved_files.append(file_path)
    return {"message": f"Uploaded {len(saved_files)} files successfully", "files": saved_files}
