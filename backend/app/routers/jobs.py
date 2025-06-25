from fastapi import APIRouter, Depends, Query, Path
from bson import ObjectId
from bson.errors import InvalidId
from typing import List, Optional
from app.models.job import Job
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.db.jobs_handler import JobsHandler
from app.core.exceptions import AppException
from app.core.response import create_response, ResponseModel

router = APIRouter()
jobs_handler = JobsHandler(db)

# === Response Messages ===
JOBS_RETRIEVED = "Jobs retrieved successfully"
JOB_RETRIEVED = "Job retrieved successfully"
FILTERED_JOBS_RETRIEVED = "Filtered jobs retrieved successfully"

@router.get("/jobs", response_model=ResponseModel[List[Job]])
async def get_all_jobs(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, gt=0, le=100),
    user_id: str = Depends(get_current_user)
):
    jobs = await jobs_handler.get_all_jobs(skip=skip, limit=limit)
    return create_response(jobs, message=JOBS_RETRIEVED)

@router.get("/jobs/filter", response_model=ResponseModel[List[Job]])
async def filter_jobs(
    location: Optional[str] = None,
    experience_level: Optional[str] = None,
    company_name: Optional[str] = None,
    technologies: Optional[List[str]] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(20, gt=0, le=100),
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

    jobs = await jobs_handler.filter_jobs(query, skip=skip, limit=limit)
    return create_response(jobs, message=FILTERED_JOBS_RETRIEVED)

@router.get("/jobs/{job_id}", response_model=ResponseModel[Job])
async def get_job_by_id(
    job_id: str = Path(...),
    user_id: str = Depends(get_current_user)
):
    try:
        # Validate ObjectId format
        if not ObjectId.is_valid(job_id):
            print(f"Invalid ObjectId format: {job_id}")
            raise AppException.invalid_id_exception()
            
        print(f"Fetching job with ID: {job_id}")
        job = await jobs_handler.get_job_by_id(job_id)
        
        if not job:
            print(f"Job not found: {job_id}")
            raise AppException.job_not_found_exception()
            
        print(f"Successfully fetched job: {job.get('title', 'Unknown')}")
        return create_response(job, message=JOB_RETRIEVED)
        
    except InvalidId:
        print(f"InvalidId exception for: {job_id}")
        raise AppException.invalid_id_exception()
    except AppException:
        # Re-raise AppExceptions as-is
        raise
    except Exception as e:
        # Log the actual error for debugging
        print(f"Unexpected error fetching job {job_id}: {str(e)}")
        print(f"Error type: {type(e)}")
        import traceback
        traceback.print_exc()
        raise AppException.job_not_found_exception()


