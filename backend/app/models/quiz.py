from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional, Any
from bson import ObjectId

class QuizDB(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    userId: str
    documentId: str
    quizType: str  # mcq, true_false, short_answer
    questions: List[dict]
    score: Optional[int] = None
    completedAt: Optional[datetime] = None
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
