from pydantic import BaseModel, Field
from typing import List
from datetime import datetime
from app.schemas.helpers import PyObjectId

class FlashcardItemSchema(BaseModel):
    id: int
    front: str
    back: str

class FlashcardGenerateRequest(BaseModel):
    document_id: str

class FlashcardGenerateResponse(BaseModel):
    flashcard_set_id: PyObjectId = Field(..., alias="_id")
    flashcards: List[FlashcardItemSchema]

    class Config:
        populate_by_name = True
        from_attributes = True

class FlashcardSetResponse(BaseModel):
    id: PyObjectId = Field(..., alias="_id")
    documentId: PyObjectId
    createdAt: datetime
    flashcards: List[FlashcardItemSchema]

    class Config:
        populate_by_name = True
        from_attributes = True
