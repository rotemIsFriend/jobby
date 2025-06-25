from pydantic import BaseModel, EmailStr, Field, validator
from typing import Optional, List
from bson import ObjectId


class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=50)
    username: str = Field(..., min_length=3, max_length=30)
    email: EmailStr
    password: str = Field(..., min_length=6)
    favorite_jobs: Optional[List[str]] = []

    @validator('username')
    def validate_username(cls, v):
        """Validate username format"""
        if not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('Username can only contain letters, numbers, hyphens, and underscores')
        return v.lower()

    @validator('full_name')
    def validate_full_name(cls, v):
        """Validate full name"""
        if len(v.strip()) < 2:
            raise ValueError('Full name must be at least 2 characters long')
        return v.strip()


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserUpdate(BaseModel):
    username: Optional[str] = Field(None, min_length=3, max_length=30)
    email: Optional[EmailStr] = None
    full_name: Optional[str] = Field(None, min_length=2, max_length=50)
    password: Optional[str] = Field(None, min_length=6)
    favorite_jobs: Optional[List[str]] = None

    @validator('username')
    def validate_username(cls, v):
        """Validate username format"""
        if v is not None and not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('Username can only contain letters, numbers, hyphens, and underscores')
        return v.lower() if v else v

    @validator('full_name')
    def validate_full_name(cls, v):
        """Validate full name"""
        if v is not None and len(v.strip()) < 2:
            raise ValueError('Full name must be at least 2 characters long')
        return v.strip() if v else v


class UserModel(BaseModel):
    id: Optional[str] = Field(alias="_id")
    full_name: str
    username: str
    email: EmailStr
    password: str
    favorite_jobs: List[str] = []
    created_at: Optional[str] = None
    updated_at: Optional[str] = None

    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str
        }