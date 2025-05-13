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
    existing = await users_handler.get_user_by_filter({"email": user.email})
    if existing:
        return create_response(
            data=None,
            message=USER_ALREADY_EXISTS
        )

    user_dict = user.dict()
    user_dict["hashed_password"] = AuthService.hash_password(user.password)
    del user_dict["password"]

    user_id = await users_handler.create_user(user_dict)

    return create_response(
        data={"id": user_id},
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
