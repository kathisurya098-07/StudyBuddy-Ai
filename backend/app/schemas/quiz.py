from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from app.schemas.helpers import PyObjectId

class QuizGenerateRequest(BaseModel):
    document_id: str
    quiz_type: str = Field("mcq", description="mcq, true_false, short_answer")
    num_questions: int = Field(10, ge=5, le=20)

class QuizQuestionSchema(BaseModel):
    id: int
    question: str
    type: str
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: str

class QuizGenerateResponse(BaseModel):
    quiz_id: PyObjectId = Field(..., alias="_id")
    questions: List[QuizQuestionSchema]

    class Config:
        populate_by_name = True
        from_attributes = True

class UserAnswer(BaseModel):
    question_id: int
    answer: str

class QuizSubmitRequest(BaseModel):
    quiz_id: str
    answers: List[UserAnswer]

class QuestionResult(BaseModel):
    question_id: int
    correct: bool
    correct_answer: str
    user_answer: str
    explanation: str

class QuizSubmitResponse(BaseModel):
    score: int
    percentage: float
    results: List[QuestionResult]

class RecentQuizResponse(BaseModel):
    id: PyObjectId = Field(..., alias="_id")
    documentId: PyObjectId
    quizType: str
    score: Optional[int] = None
    completedAt: Optional[datetime] = None
    createdAt: datetime

    class Config:
        populate_by_name = True
        from_attributes = True
