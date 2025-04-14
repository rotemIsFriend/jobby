from fastapi import APIRouter, Depends, HTTPException, status
from app.models.user import UserCreate
from app.db.mongo import db
from app.db.user_handler import UserHandler
from app.services.auth_service import AuthService

from app.services.token_handler import TokenHandler
from app.services.auth_dependency import get_current_user
from app.core.exceptions import AppException


router = APIRouter()
users_handler = UserHandler(db)

# Register endpoint
# This endpoint is used to register a new user.
@router.post("/register")
async def register_user(user: UserCreate):
    existing = await users_handler.get_user_by_filter({"email": user.email})
    if existing:
        return {"error": "User already exists"}

    user_dict = user.dict()
    user_dict["hashed_password"] = AuthService.hash_password(user.password)
    del user_dict["password"]

    user_id = await users_handler.create_user(user_dict)
    return {"message": "User registered", "id": user_id}


# Login endpoint
# This endpoint is used to authenticate a user and generate a JWT token.
@router.post("/login")
async def login_user(user: UserCreate):
    existing = await users_handler.get_user_by_filter({"email": user.email})

    if not existing or not AuthService.verify_password(user.password, existing["hashed_password"]):
        raise AppException.invalid_credentials_exception()

    token = TokenHandler.create_access_token({"sub": str(existing["_id"])})
    return {"access_token": token, "token_type": "bearer"}