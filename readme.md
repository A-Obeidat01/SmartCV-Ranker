# AI Hiring Assistant

An offline-ready AI-powered recruitment system that helps HR teams analyze large numbers of CVs, rank candidates, and generate personalized interview questions.

The system allows the HR team to:

* Create and save a job description
* Upload multiple CVs
* Parse and extract candidate information
* Evaluate each candidate against the job requirements using a local LLM
* Rank candidates automatically
* Generate personalized interview questions for each candidate

---

# Features

## 1. Job Understanding

The HR user enters:

* Job title
* Job description
* Required level (Junior / Mid / Senior)
* Number of top candidates
* Interview question type
* Number of interview questions

The system stores this information and uses it in all later steps.

Example:

```json
{
  "job_title": "Backend Developer",
  "job_description": "Looking for a Backend Developer with Python, FastAPI, SQL, Docker and REST API experience.",
  "required_level": "junior",
  "top_n": 3,
  "question_type": "technical",
  "questions_count": 5
}
```

---

## 2. CV Upload

The system accepts multiple CV files.

Supported formats:

* PDF
* JPG
* PNG

Uploaded files are stored locally and later parsed automatically.

---

## 3. CV Parsing

The parser extracts:

* Candidate name
* Email
* Phone number
* Skills
* Experience
* Education
* CV text

Technologies used:

* `pypdf`
* `pytesseract`
* `pdf2image`
* `OpenCV`

If a PDF already contains readable text, the system extracts it directly.
If not, it falls back to OCR.

---

## 4. Candidate Evaluation

Each CV is evaluated against the saved job requirements using a local LLM.

The evaluation includes:

* Matching skills
* Missing skills
* Strengths
* Weaknesses
* Candidate level estimation
* Final score

Example output:

```json
{
  "file": "candidate1.pdf",
  "score": 82,
  "evaluation": "Candidate matches most required backend skills but lacks Docker experience."
}
```

---

## 5. Candidate Ranking

After evaluation, candidates are sorted automatically based on their score.

The system returns:

* Job title
* Required level
* Ranked candidates

Example:

```json
{
  "job_title": "Backend Developer",
  "required_level": "junior",
  "ranked_candidates": [
    {
      "file": "candidate1.pdf",
      "score": 90
    },
    {
      "file": "candidate2.pdf",
      "score": 74
    }
  ]
}
```

---

## 6. Personalized Interview Questions

The system generates custom interview questions for each candidate.

The generated questions depend on:

* Candidate CV
* Job requirements
* Required level
* Question type
* Number of questions

Example:

* Junior candidate → simpler questions
* Senior candidate → advanced and scenario-based questions
* Missing skill → extra question about that weakness

Example output:

```json
{
  "candidate": "candidate1.pdf",
  "questions": [
    "What is the difference between GET and POST in FastAPI?",
    "How would you design a REST API for a login system?",
    "You mentioned SQL experience. Explain INNER JOIN."
  ]
}
```

---

# Project Structure

```text
backend/
│
├── main.py
├── models/
│   └── schemas.py
├── routers/
│   ├── job_router.py
│   ├── upload_router.py
│   ├── cv_router.py
│   ├── evaluation_llm_router.py
│   ├── ranking_router.py
│   └── interview_question_router.py
│
├── services/
│   ├── job_service.py
│   ├── upload_service.py
│   ├── cv_service.py
│   ├── evaluation_llm_service.py
│   ├── ranking_service.py
│   └── interview_question_service.py
│
├── storage/
│   ├── current_job.json
│   ├── parsed_cvs.json
│   ├── evaluations.json
│   └── ranked_candidates.json
│
└── uploaded_cvs/

frontend/
│
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   └── assets/
│
├── package.json
└── vite.config.js
```

---

# Backend Technologies

* FastAPI
* Pydantic
* Ollama
* LLaMA 3.2
* PyPDF
* Tesseract OCR
* OpenCV
* Python

---

# Frontend Technologies

* React
* Vite
* Tailwind CSS
* Lucide React

---

# API Endpoints

## Job

```text
POST /jobs/job-understanding
```

## Upload CVs

```text
POST /upload/upload-cvs
```

## Parse CVs

```text
GET /cvs/parse-all-cvs
```

## Evaluate Candidates

```text
POST /evaluation-llm/evaluate-candidates-llm
```

## Rank Candidates

```text
POST /ranking/rank-candidates-llm
```

## Generate Interview Questions

```text
POST /interview-questions/generate-interview-questions
```

---

# Installation

## 1. Clone the Repository

```bash
git clone https://github.com/your-username/ai-hiring-assistant.git
cd ai-hiring-assistant
```

---

## 2. Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Run the backend:

```bash
uvicorn backend.main:app --reload
```

Backend URL:

```text
http://127.0.0.1:8000
```

Swagger:

```text
http://127.0.0.1:8000/docs
```

---

## 3. Install Ollama

Install Ollama and pull the required model:

```bash
ollama pull llama3.2:3b
```

Make sure Ollama is running locally:

```text
http://127.0.0.1:11434
```

---

## 4. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

---

# CORS Configuration

The backend includes CORS support for the frontend:

```python
allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]
```

---

# Workflow

1. Save the job requirements
2. Upload CV files
3. Parse CVs
4. Evaluate candidates
5. Rank candidates
6. Generate interview questions

---

# Future Improvements

* Export results to PDF
* Export ranked candidates to Excel
* Add candidate dashboard
* Add authentication and admin panel
* Add database support instead of JSON files
* Add multilingual support
* Add recruiter notes and candidate status

---

# Author

Created by Obeidat as an AI-powered recruitment assistant project.
