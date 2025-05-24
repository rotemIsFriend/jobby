from fastapi import APIRouter, Depends, status, Query
from typing import List
from bson.errors import InvalidId

from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.models.job import Job
from app.core.exceptions import AppException
from app.core.response import create_response, ResponseModel

router = APIRouter()
jobs_handler = JobsHandler(db)

# === Response Messages ===
FAVORITES_RETRIEVED = "Favorite jobs retrieved successfully"
JOB_ADDED_TO_FAVORITES = "Job added to favorites"
JOB_REMOVED_FROM_FAVORITES = "Job removed from favorites"

@router.get("/favorites", response_model=ResponseModel[List[Job]])
async def get_saved_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, gt=0, le=100),
    user_id: str = Depends(get_current_user)
):
    try:
        jobs = await jobs_handler.get_saved_jobs_for_user(user_id, skip=skip, limit=limit)
        return create_response(jobs, message="Favorite jobs retrieved successfully")
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))

@router.post("/favorites/{job_id}", status_code=status.HTTP_201_CREATED)
async def save_job_to_favorites(job_id: str, user_id: str = Depends(get_current_user)):
    try:
        success = await jobs_handler.save_job_for_user(user_id, job_id)
        if not success:
            raise AppException.already_saved_exception()
        return create_response(
            data={"job_id": job_id},
            message=JOB_ADDED_TO_FAVORITES
        )
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))

@router.delete("/favorites/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def remove_saved_job(job_id: str, user_id: str = Depends(get_current_user)):
    try:
        success = await jobs_handler.remove_saved_job(user_id, job_id)
        if not success:
            raise AppException.job_not_saved_exception()
        return  # 204 - No Content
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))
