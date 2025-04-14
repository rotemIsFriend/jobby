from fastapi import APIRouter, Depends
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.db.user_handler import UserHandler
from app.core.exceptions import AppException

router = APIRouter()
jobs_handler = JobsHandler(db)
user_handler = UserHandler(db)


@router.get("/dashboard")
async def get_dashboard(user_id: str = Depends(get_current_user)):
    try:
        user = await user_handler.get_user_by_id(user_id)
        if not user:
            raise AppException.user_not_found_exception()

        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)

        return {
            "email": user["email"],
            "saved_jobs": saved_jobs,
            "recommended_jobs": []
        }
    except Exception as e:
        raise AppException.generic_exception(str(e))
