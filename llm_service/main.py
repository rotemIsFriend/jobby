from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from typing import List
from bson import ObjectId
from backend.app.services.auth_dependency import get_current_user
from backend.app.db.mongo import db
from .llm import call_openai
from backend.app.models.job import Job

app = FastAPI()


class ChatRequest(BaseModel):
    job_id: str
    user_message: str


@app.get("/favorites/jobs", response_model=List[Job])
async def get_favorite_jobs(user_id: str = Depends(get_current_user)):
    user = await db["users"].find_one({"_id": ObjectId(user_id)})
    if not user or "favorite_jobs" not in user:
        return []

    job_ids = [ObjectId(jid) for jid in user["favorite_jobs"]]
    cursor = db["jobs"].find({"_id": {"$in": job_ids}})
    jobs = await cursor.to_list(length=100)

    return jobs


@app.post("/interview")
async def interview(request: ChatRequest, user_id: str = Depends(get_current_user)):
    job = await db["jobs"].find_one({"_id": ObjectId(request.job_id)})
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    try:
        reply = await call_openai(
            job_title=job.get("title", ""),
            company_name=job.get("company", ""),
            description=job.get("description", ""),
            user_message=request.user_message
        )
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
