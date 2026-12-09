from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional
from bson import ObjectId

class DocumentDB(BaseModel):
    id: Optional[str] = Field(default=None, alias="_id")
    userId: str
    filename: str
    originalName: str
    filePath: str
    fileSize: int
    uploadDate: datetime = Field(default_factory=datetime.utcnow)
    summary: Optional[str] = None

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
