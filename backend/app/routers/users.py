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

# === Helper Functions ===
def calculate_profile_completion(user: dict) -> int:
    """Calculate profile completion percentage"""
    required_fields = ["email", "username", "full_name"]
    completed_fields = sum(1 for field in required_fields if user.get(field))
    return int((completed_fields / len(required_fields)) * 100)

# --- GET /profile ---
@router.get("/profile")
async def get_my_profile(user_id: str = Depends(get_current_user)):
    try:
        user = await users_handler.get_user_by_id(user_id)
        if not user:
            raise AppException.user_not_found_exception()
        
        # Enhanced profile data including full_name and statistics
        profile_data = {
            "email": user.get("email"),
            "username": user.get("username"),
            "full_name": user.get("full_name", ""),
            "saved_jobs": user.get("favorite_jobs", []),
            "created_at": user.get("created_at"),
            "last_updated": user.get("updated_at"),
            "stats": {
                "saved_jobs_count": len(user.get("favorite_jobs", [])),
                "profile_completion": calculate_profile_completion(user),
                "member_since": user.get("created_at")
            }
        }
        
        return create_response(
            data=profile_data,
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

        # Validate email uniqueness if email is being updated
        if "email" in update_fields:
            existing_user = await users_handler.get_user_by_filter({
                "email": update_fields["email"],
                "_id": {"$ne": user_id}  # Exclude current user
            })
            if existing_user:
                raise AppException.email_already_exists_exception()

        # Validate username uniqueness if username is being updated  
        if "username" in update_fields:
            existing_user = await users_handler.get_user_by_filter({
                "username": update_fields["username"],
                "_id": {"$ne": user_id}  # Exclude current user
            })
            if existing_user:
                # You'll need to add this exception - see next section
                raise AppException.username_already_exists_exception()

        updated_user = await users_handler.update_user(user_id, update_fields)

        if not updated_user:
            raise AppException.user_not_found_exception()

        # Return updated profile data
        return create_response(
            data={
                "user_id": user_id,
                "updated_fields": list(update_fields.keys()),
                "profile": {
                    "email": updated_user.get("email"),
                    "username": updated_user.get("username"),
                    "full_name": updated_user.get("full_name", "")
                }
            },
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