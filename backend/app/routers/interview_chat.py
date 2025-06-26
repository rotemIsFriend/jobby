from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from typing import List, Dict, Any
from app.db.jobs_handler import JobsHandler
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.services.llm_client import get_llm_response
from app.core.response import create_response
from app.core.exceptions import AppException
from datetime import datetime
import logging

logger = logging.getLogger(__name__)
router = APIRouter()
jobs_handler = JobsHandler(db)

class ChatRequest(BaseModel):
    job_id: str = Field(..., description="ID of the job for interview practice")
    message: str = Field(..., description="User's message")

def normalize_job_data(job: Dict[str, Any]) -> Dict[str, Any]:
    """Normalize job data for consistent response format"""
    return {
        "id": str(job["_id"]),
        "title": job.get("title", "Unknown Position"),
        "company_name": job.get("company_name", "Unknown Company"),
        "technologies": job.get("technologies", [])[:5],
        "experience_level": job.get("experience_level", "Not specified"),
        "location": job.get("location", "Not specified"),
        "description_preview": (
            job.get("description", "")[:150] + "..." 
            if len(job.get("description", "")) > 150 
            else job.get("description", "No description available")
        )
    }

@router.get("/interview/jobs")
async def get_interview_jobs(user_id: str = Depends(get_current_user)):
    """Get user's saved jobs for interview practice"""
    try:
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        
        if not saved_jobs:
            return create_response(
                data=[],
                message="No saved jobs found. Save some jobs first to practice interviews!"
            )
        
        interview_jobs = []
        for job in saved_jobs:
            try:
                normalized_job = normalize_job_data(job)
                interview_jobs.append(normalized_job)
            except Exception as e:
                logger.warning(f"Failed to normalize job {job.get('_id', 'unknown')}: {e}")
                continue
        
        return create_response(
            data=interview_jobs,
            message=f"Found {len(interview_jobs)} jobs available for interview practice"
        )
        
    except Exception as e:
        logger.error(f"Get interview jobs error: {e}")
        raise HTTPException(status_code=500, detail="Failed to retrieve interview jobs")

@router.post("/interview/start")
async def start_interview_session(request: ChatRequest, user_id: str = Depends(get_current_user)):
    """Start a new interview session"""
    try:
        # Validate job exists and user has access
        job = await jobs_handler.get_job_by_id(request.job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        saved_job_ids = [str(saved_job["_id"]) for saved_job in saved_jobs]
        
        if request.job_id not in saved_job_ids:
            raise HTTPException(status_code=403, detail="You can only practice interviews for your saved jobs")
        
        # Get welcome message from LLM - FIXED PAYLOAD FORMAT
        welcome_payload = {
            "job_id": request.job_id,
            "job_title": job.get("title", ""),
            "company_name": job.get("company_name", ""),
            "description": job.get("description", "")[:1000],  # Limit description
            "technologies": job.get("technologies", [])[:10],   # Limit technologies
            "user_message": "Hello! I'd like to start practicing for this job interview. Please provide a warm welcome and ask me the first interview question based on this role."
        }
        
        print(f"🔍 DEBUG: Calling LLM with payload: {welcome_payload}")
        welcome_message = await get_llm_response(welcome_payload)
        print(f"🔍 DEBUG: Received welcome message: {welcome_message[:100]}...")
        
        return create_response({
            "welcome_message": welcome_message,
            "job_context": normalize_job_data(job),
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Start interview error: {e}")
        raise HTTPException(status_code=500, detail="Failed to start interview session")

@router.post("/interview/continue")
async def continue_interview(request: ChatRequest, user_id: str = Depends(get_current_user)):
    """Continue an ongoing interview conversation"""
    try:
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")
        
        # Validate job and access
        job = await jobs_handler.get_job_by_id(request.job_id)
        if not job:
            raise HTTPException(status_code=404, detail="Job not found")
        
        saved_jobs = await jobs_handler.get_saved_jobs_for_user(user_id)
        saved_job_ids = [str(saved_job["_id"]) for saved_job in saved_jobs]
        
        if request.job_id not in saved_job_ids:
            raise HTTPException(status_code=403, detail="You can only practice interviews for your saved jobs")
        
        # Get AI response - FIXED PAYLOAD FORMAT
        chat_payload = {
            "job_id": request.job_id,
            "job_title": job.get("title", ""),
            "company_name": job.get("company_name", ""),
            "description": job.get("description", "")[:1000],  # Limit description
            "technologies": job.get("technologies", [])[:10],   # Limit technologies
            "user_message": request.message.strip()
        }
        
        print(f"🔍 DEBUG: Calling LLM with chat payload: {chat_payload}")
        ai_response = await get_llm_response(chat_payload)
        print(f"🔍 DEBUG: Received AI response: {ai_response[:100]}...")
        
        return create_response({
            "ai_response": ai_response,
            "timestamp": datetime.utcnow().isoformat()
        })
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Continue interview error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get interview response")