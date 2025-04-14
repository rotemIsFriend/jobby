from fastapi import APIRouter, Depends, Query, Path, HTTPException
from bson import ObjectId
from typing import List, Optional
from app.models.job import Job
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.core.exceptions import AppException


router = APIRouter()
jobs_handler = JobsHandler(db)

@router.get("/jobs", response_model=List[Job])
async def get_all_jobs(user_id: str = Depends(get_current_user)):
    return await jobs_handler.get_all_jobs()

@router.get("/jobs/{job_id}", response_model=Job)
async def get_job_by_id(
    job_id: str = Path(...),
    user_id: str = Depends(get_current_user)
):
    job = await jobs_handler.get_job_by_id(job_id)
    if not job:
        raise AppException.job_not_found_exception()
    return job

@router.get("/jobs/filter", response_model=List[Job])
async def filter_jobs(
    location: Optional[str] = None,
    experience_level: Optional[str] = None,
    company_name: Optional[str] = None,
    technologies: Optional[List[str]] = Query(None),
    user_id: str = Depends(get_current_user)
):
    query = {}
    if location:
        query["location"] = location
    if experience_level:
        query["experience_level"] = experience_level
    if company_name:
        query["company_name"] = company_name
    if technologies:
        query["technologies"] = {"$all": technologies}

    filtered_jobs = await jobs_handler.filter_jobs(query)
    return filtered_jobs

