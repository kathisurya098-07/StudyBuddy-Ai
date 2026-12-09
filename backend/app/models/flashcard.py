from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId

class FlashcardItem(BaseModel):
    id: int
    front: str
    back: str

class FlashcardDB(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    userId: str
    documentId: str
    flashcards: List[FlashcardItem]
    createdAt: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
