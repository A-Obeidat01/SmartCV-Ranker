from sqlalchemy import Column, Integer, String, Text
from backend.database import Base


class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)

    job_title = Column(String)
    job_description = Column(Text)
    required_level = Column(String)

    top_n = Column(Integer)
    question_type = Column(String)
    questions_count = Column(Integer)

    technical_skills = Column(Integer)
    relevant_projects = Column(Integer)
    experience = Column(Integer)
    education = Column(Integer)