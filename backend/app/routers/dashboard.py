from fastapi import APIRouter, Depends
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.db.user_handler import UserHandler
from app.core.exceptions import AppException
from app.core.response import create_response

router = APIRouter()
jobs_handler = JobsHandler(db)
user_handler = UserHandler(db)

# === Response Messages ===
DASHBOARD_LOADED_SUCCESSFULLY = "Dashboard loaded successfully"
DASHBOARD_LOAD_FAILED = "Failed to load dashboard"

@router.get("/dashboard")
async def get_dashboard(user_id: str = Depends(get_current_user)):
    try:
        user = await user_handler.get_user_by_id(user_id)
        if not user:
            raise AppException.user_not_found_exception()

        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        total_jobs = await jobs_handler.get_all_jobs()
        recent_jobs = await jobs_handler.get_recent_jobs(limit=5)

        return create_response(
            data={
                "email": user["email"],
                "saved_jobs_count": len(saved_jobs),
                "recent_jobs": recent_jobs,
                "recommended_jobs": [],
                "total_jobs_available": total_jobs
            },
            message=DASHBOARD_LOADED_SUCCESSFULLY
        )

    except Exception as e:
        print(f"Dashboard error: {e}")
        raise AppException.generic_exception(DASHBOARD_LOAD_FAILED)
