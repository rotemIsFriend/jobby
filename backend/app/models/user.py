from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from bson import ObjectId


class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    favorite_jobs: Optional[List[str]] = []


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    favorite_jobs: Optional[List[str]] = None


class UserModel(BaseModel):
    id: Optional[str] = Field(alias="_id")
    username: str
    email: EmailStr
    password: str
    favorite_jobs: List[str] = []

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str
        }
