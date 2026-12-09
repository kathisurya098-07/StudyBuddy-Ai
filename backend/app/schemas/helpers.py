from pydantic import BaseModel, BeforeValidator, model_validator
from typing import Annotated, Any
from bson import ObjectId

# Custom type for handling MongoDB ObjectIds in Pydantic schemas
PyObjectId = Annotated[str, BeforeValidator(str)]

class MongoBaseModel(BaseModel):
    class Config:
        populate_by_name = True
        from_attributes = True

    @model_validator(mode="before")
    @classmethod
    def map_mongo_id(cls, data: Any) -> Any:
        if isinstance(data, dict):
            if "_id" in data:
                for id_name in ["id", "quiz_id", "flashcard_set_id", "plan_id"]:
                    if id_name in cls.model_fields and id_name not in data:
                        data = dict(data)
                        data[id_name] = data["_id"]
                        break
        return data
