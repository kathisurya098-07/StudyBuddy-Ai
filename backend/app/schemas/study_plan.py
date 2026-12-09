from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from datetime import datetime
from app.schemas.helpers import PyObjectId

class StudyPlanGenerateRequest(BaseModel):
    subjects: List[str] = Field(..., min_length=1)
    exam_date: str
    daily_hours: int = Field(..., ge=1, le=12)
    priority_topics: str

class StudyTask(BaseModel):
    time: str
    subject: str
    task: str
    duration_mins: int

class StudyPlanResponse(BaseModel):
    plan_id: PyObjectId = Field(..., alias="_id")
    weekly_schedule: Dict[str, List[StudyTask]]
    priority_topics: List[str]
    revision_strategy: str

    class Config:
        populate_by_name = True
        from_attributes = True

class StudyPlanListResponse(BaseModel):
    id: PyObjectId = Field(..., alias="_id")
    subjects: List[str]
    examDate: str
    dailyHours: int
    createdAt: datetime

    class Config:
        populate_by_name = True
        from_attributes = True
