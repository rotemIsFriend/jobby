from fastapi import APIRouter, Depends, status
from typing import List
from bson.errors import InvalidId
from pymongo.errors import DuplicateKeyError

from app.core.exceptions import AppException
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.db.user_handler import UserHandler
from app.models.job import Job
from app.models.user import UserUpdate
from app.core.response import create_response

router = APIRouter()
jobs_handler = JobsHandler(db)
users_handler = UserHandler(db)

# === Response Messages ===
PROFILE_RETRIEVED = "Profile retrieved successfully"
PROFILE_UPDATED = "Profile updated successfully"
PROFILE_DELETED = "Profile deleted successfully"

# --- GET /profile ---
@router.get("/profile")
async def get_my_profile(user_id: str = Depends(get_current_user)):
    try:
        user = await users_handler.get_user_by_id(user_id)
        if not user:
            raise AppException.user_not_found_exception()
        return create_response(
            data={
                "email": user.get("email"),
                "username": user.get("username"),
                "saved_jobs": user.get("saved_jobs", [])
            },
            message=PROFILE_RETRIEVED
        )
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))

# --- PATCH /profile ---
@router.patch("/profile")
async def update_profile(data: UserUpdate, user_id: str = Depends(get_current_user)):
    try:
        update_fields = data.dict(exclude_unset=True)

        if not update_fields:
            raise AppException.invalid_update_payload_exception()

        updated_user = await users_handler.update_user(user_id, update_fields)

        if not updated_user:
            raise AppException.user_not_found_exception()

        return create_response(
            data={"user_id": user_id},
            message=PROFILE_UPDATED
        )

    except InvalidId:
        raise AppException.invalid_id_exception()

    except DuplicateKeyError:
        raise AppException.email_already_exists_exception()

    except Exception as e:
        raise AppException.generic_exception(str(e))

# --- DELETE /profile ---
@router.delete("/profile", status_code=status.HTTP_204_NO_CONTENT)
async def delete_my_profile(user_id: str = Depends(get_current_user)):
    try:
        deleted = await users_handler.delete_user_by_id(user_id)
        if not deleted:
            raise AppException.user_not_found_exception()
        return
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))
