from fastapi import APIRouter, Depends
from app.models.user import UserCreate, UserLogin
from app.db.mongo import db
from app.db.user_handler import UserHandler
from app.services.auth_service import AuthService
from app.services.token_handler import TokenHandler
from app.services.auth_dependency import get_current_user
from app.core.exceptions import AppException
from app.core.response import create_response

router = APIRouter()
users_handler = UserHandler(db)

# === Response Messages ===
USER_ALREADY_EXISTS = "User already exists"
USER_REGISTERED_SUCCESSFULLY = "User registered successfully"
LOGIN_SUCCESSFUL = "Login successful"

# === Register Endpoint ===
@router.post("/register")
async def register_user(user: UserCreate):
    existing_email = await users_handler.get_user_by_filter({"email": user.email})
    if existing_email:
        raise AppException.email_already_exists_exception()

    existing_username = await users_handler.get_user_by_filter({"username": user.username})
    if existing_username:
        raise AppException.username_already_exists_exception()

    user_dict = {
        "full_name": user.full_name,
        "username": user.username,
        "email": user.email,
        "hashed_password": AuthService.hash_password(user.password),
        "favorite_jobs": user.favorite_jobs or [],
        "is_active": True
    }

    user_data = await users_handler.create_user(user_dict)

    token = TokenHandler.create_access_token({"sub": str(user_data["id"])})
    return create_response(
        data={"access_token": token, "token_type": "bearer"},
        message=USER_REGISTERED_SUCCESSFULLY
    )


# === Login Endpoint ===
@router.post("/login")
async def login_user(user: UserLogin):
    existing = await users_handler.get_user_by_filter({"email": user.email})

    if not existing or not AuthService.verify_password(user.password, existing["hashed_password"]):
        raise AppException.invalid_credentials_exception()

    token = TokenHandler.create_access_token({"sub": str(existing["_id"])})

    return create_response(
        data={"access_token": token, "token_type": "bearer"},
        message=LOGIN_SUCCESSFUL
    )
