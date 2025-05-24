from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional
from bson import ObjectId

class Job(BaseModel):
    id: Optional[str] = Field(alias="_id")
    title: str
    company_name: str
    location: str
    experience_level: Optional[str] = None
    technologies: Optional[List[str]] = []
    description: str
    created_at: Optional[datetime]

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda dt: dt.isoformat()
        }
