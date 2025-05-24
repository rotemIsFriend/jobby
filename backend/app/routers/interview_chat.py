# app/routers/interview_chat.py
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from app.db.jobs_handler import JobsHandler
from app.services.auth_dependency import get_current_user
from app.db.mongo import db
from app.services.llm_client import get_llm_response
from app.core.response import create_response
from app.core.exceptions import AppException

router = APIRouter()
jobs_handler = JobsHandler(db)

class ChatRequest(BaseModel):
    job_id: str
    message: str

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
