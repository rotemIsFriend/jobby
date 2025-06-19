# app/routers/interview_chat.py - Enhanced for new interview feature
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from app.db.jobs_handler import JobsHandler
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.services.llm_client import get_llm_response
from app.core.response import create_response
from app.core.exceptions import AppException
from datetime import datetime

router = APIRouter()
jobs_handler = JobsHandler(db)

class ChatRequest(BaseModel):
    job_id: str
    message: str

# Keep your existing endpoint for backward compatibility
@router.post("/chat/interview")
async def interview_chat(request: ChatRequest, user_id: str = Depends(get_current_user)):
    job = await jobs_handler.get_job_by_id(request.job_id)
    if not job:
        raise AppException.job_not_found_exception()

    payload = {
        "job_title": job["title"],
        "company_name": job["company_name"],
        "description": job["description"],
        "user_message": request.message
    }

    reply = await get_llm_response(payload)
    return create_response({"reply": reply})

# NEW ENDPOINTS for the interview feature:

@router.get("/interview/jobs")
async def get_interview_jobs(user_id: str = Depends(get_current_user)):
    """Get user's saved jobs for interview practice selection"""
    try:
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        
        if not saved_jobs:
            return create_response(
                data=[],
                message="No saved jobs found. Save some jobs first to practice interviews!"
            )
        
        # Format jobs for interview selection UI
        interview_jobs = []
        for job in saved_jobs:
            top_technologies = job.get("technologies", [])[:3]
            
            formatted_job = {
                "id": str(job["_id"]),
                "title": job.get("title", "Unknown Position"),
                "company_name": job.get("company_name", "Unknown Company"),
                "technologies": top_technologies,
                "experience_level": job.get("experience_level", "Not specified"),
                "location": job.get("location", "Not specified"),
                "description_preview": (
                    job.get("description", "")[:150] + "..." 
                    if len(job.get("description", "")) > 150 
                    else job.get("description", "No description available")
                )
            }
            interview_jobs.append(formatted_job)
        
        return create_response(
            data=interview_jobs,
            message="Interview-ready jobs retrieved successfully"
        )
        
    except Exception as e:
        print(f"Get interview jobs error: {e}")
        raise AppException.generic_exception("Failed to retrieve interview jobs")

@router.post("/interview/start")
async def start_interview_session(request: ChatRequest, user_id: str = Depends(get_current_user)):
    """Start a new interview session with welcome message"""
    try:
        # Validate job exists and user has access
        job = await jobs_handler.get_job_by_id(request.job_id)
        if not job:
            raise AppException.job_not_found_exception()
        
        # Verify job is in user's saved jobs
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        saved_job_ids = [str(saved_job["_id"]) for saved_job in saved_jobs]
        
        if request.job_id not in saved_job_ids:
            raise AppException.forbidden_exception()
        
        # Create welcome message payload
        welcome_payload = {
            "job_title": job["title"],
            "company_name": job["company_name"],
            "description": job["description"],
            "technologies": job.get("technologies", []),
            "user_message": "start interview"  # Special message to trigger welcome
        }
        
        reply = await get_llm_response(welcome_payload)
        
        return create_response({
            "welcome_message": reply,
            "job_context": {
                "id": str(job["_id"]),
                "title": job["title"],
                "company_name": job["company_name"],
                "technologies": job.get("technologies", [])
            },
            "timestamp": datetime.utcnow().isoformat()
        }, message="Interview session started successfully")
        
    except Exception as e:
        print(f"Interview start error: {e}")
        raise AppException.generic_exception("Failed to start interview session")

@router.post("/interview/continue")
async def continue_interview(request: ChatRequest, user_id: str = Depends(get_current_user)):
    """Continue an ongoing interview conversation"""
    try:
        # Same validation as start
        job = await jobs_handler.get_job_by_id(request.job_id)
        if not job:
            raise AppException.job_not_found_exception()
        
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        saved_job_ids = [str(saved_job["_id"]) for saved_job in saved_jobs]
        
        if request.job_id not in saved_job_ids:
            raise AppException.forbidden_exception()
        
        # Use existing chat functionality
        payload = {
            "job_title": job["title"],
            "company_name": job["company_name"],
            "description": job["description"],
            "technologies": job.get("technologies", []),
            "user_message": request.message
        }
        
        reply = await get_llm_response(payload)
        
        return create_response({
            "ai_response": reply,
            "timestamp": datetime.utcnow().isoformat()
        }, message="Interview response generated successfully")
        
    except Exception as e:
        print(f"Interview continue error: {e}")
        raise AppException.generic_exception("Failed to get interview response")