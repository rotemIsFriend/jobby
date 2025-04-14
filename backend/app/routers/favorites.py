from fastapi import APIRouter, Depends, status
from typing import List
from bson.errors import InvalidId

from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.models.job import Job
from app.core.exceptions import AppException

router = APIRouter()
jobs_handler = JobsHandler(db)

@router.get("/favorites", response_model=List[Job])
async def get_saved_jobs(user_id: str = Depends(get_current_user)):
    try:
        return await jobs_handler.get_saved_jobs_for_user(user_id)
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
        return {"message": "Job added to favorites."}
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
        return
    except InvalidId:
        raise AppException.invalid_id_exception()
    except Exception as e:
        raise AppException.generic_exception(str(e))
