from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
from app.schemas.helpers import PyObjectId

class DocumentRename(BaseModel):
    new_name: str = Field(..., min_length=1)

class DocumentResponse(BaseModel):
    id: PyObjectId = Field(..., alias="_id")
    userId: PyObjectId
    filename: str
    originalName: str
    filePath: str
    fileSize: int
    uploadDate: datetime
    summary: Optional[str] = None

    model_config = {
        "populate_by_name": True,
        "from_attributes": True,
    }

    def model_post_init(self, __context):
        # Ensure 'id' is always populated from '_id'
        pass
