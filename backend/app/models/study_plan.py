from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId

class StudyPlanDB(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    userId: str
    subjects: List[str]
    examDate: str
    dailyHours: int
    plan: dict  # weekly_schedule, priority_topics, revision_strategy
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
