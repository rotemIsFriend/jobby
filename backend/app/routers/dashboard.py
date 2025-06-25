from fastapi import APIRouter, Depends
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.db.user_handler import UserHandler
from app.core.exceptions import AppException
from app.core.response import create_response
from typing import List, Dict, Any
from datetime import datetime, timedelta
import logging

router = APIRouter()
jobs_handler = JobsHandler(db)
user_handler = UserHandler(db)
logger = logging.getLogger(__name__)

@router.get("/dashboard")
async def get_dashboard(user_id: str = Depends(get_current_user)):
    """Get dashboard data for authenticated user"""
    try:
        # Get user info
        user = await user_handler.get_user_by_id(user_id)
        if not user:
            raise AppException.user_not_found_exception()

        # Get user's saved jobs
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id, limit=5)
        saved_count = len(saved_jobs)
        
        # Get recent jobs
        recent_jobs = await jobs_handler.get_recent_jobs(limit=10)
        
        # Get recommendations based on saved jobs
        recommended_jobs = []
        if saved_jobs:
            # Extract technologies from saved jobs
            user_technologies = set()
            for job in saved_jobs:
                if job.get("technologies"):
                    user_technologies.update(job["technologies"])
            
            if user_technologies:
                recommended_jobs = await jobs_handler.get_jobs_by_technologies(
                    list(user_technologies), limit=5
                )

        # Calculate stats
        recent_threshold = datetime.utcnow() - timedelta(days=7)
        new_jobs_count = await jobs_handler.collection.count_documents({
            "created_at": {"$gte": recent_threshold}
        })

        return create_response({
            "user": {
                "id": str(user["_id"]),
                "username": user.get("username", ""),
                "email": user.get("email", ""),
                "full_name": user.get("full_name", "")
            },
            "stats": {
                "saved_jobs_count": saved_count,
                "new_jobs_count": new_jobs_count
            },
            "saved_jobs": saved_jobs,
            "recent_jobs": recent_jobs[:5],
            "recommended_jobs": recommended_jobs
        })

    except Exception as e:
        logger.error(f"Dashboard error: {e}")
        raise AppException.generic_exception("Failed to load dashboard")