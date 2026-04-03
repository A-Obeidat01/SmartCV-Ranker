# Obeidat Hire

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
* Evaluation Weights
  * Technical Skills
  * Relevant Projects
  * Experience
  * Education

The system stores this information and uses it in all later steps.

Example:

```json
{
  "job_title": "Quality Assurance Engineering",
  "job_description": "Bachelor's degree in Computer Science/IT or a related field One year of practical experience in Software Testing/QA Understanding of SDLC/STLC fundamentals and manual software testing Experience in preparing and implementing Test Cases and documenting errors",
  "required_level": "junior",
  "evaluation_weights": {
    "Technical Skills": 40,
    "Relevant Projects": 25,
    "Experience": 20,
    "Education": 15
  },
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



If a PDF already contains readable text, the system extracts it directly.
If not, it falls back to Tesseract OCR.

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
      "file": "Abdalrahman Obeidat(1) (3).pdf",
      "evaluation": "Score: 62 
                    Technical Skills Score: 36 
                    Relevant Projects Score: 30 
                    Experience Score: 48 
                    Education Score: 12"
    }
```

---

## 5. Candidate Ranking

After evaluation, candidates are sorted automatically based on their score.

The system returns:

* Job title
* Required Level
* Ranked Candidates
  * File Name
  * Score
  * Why Selected
  * Weak Areas
  * Evaluation

Example:

```json
{
    "job_title": "Quality Assurance Engineering",
  "required_level": "junior",
  "ranked_candidates": [
    {
      "file": "Abdalrahman Obeidat(1) (3).pdf",
      "score": 62,
      "why_selected": [
        "• Junior QA Engineer experience with hands-on training",
        "• Familiarity with Selenium WebDriver and TestNG",
        "• Good attention to detail and problem-solving skills"
      ],
      "weak_areas": [
        "• Lack of education in Computer Science/IT or related field"
      ],
      "evaluation": "Score: 62 
                    Technical Skills Score: 36 
                    Relevant Projects Score: 30 
                    Experience Score: 48 
                    Education Score: 12"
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



## 1. Backend Setup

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

## 2. Install Ollama

Install Ollama and pull the required model:

```bash
ollama pull llama3.2:3b
```

Make sure Ollama is running locally:

```text
http://127.0.0.1:11434
```

---

## 3. Frontend Setup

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
