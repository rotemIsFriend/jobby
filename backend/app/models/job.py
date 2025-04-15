from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class Job(BaseModel):
    id: Optional[str] = Field(alias="_id")
    title: str
    description: str
    company_name: str
    location: str
    experience_level: str
    technologies: List[str]
    created_at: Optional[datetime] = None

    class Config:
        allow_population_by_field_name = True
