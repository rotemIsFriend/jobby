from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
from llm import call_openai
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI()

class ChatRequest(BaseModel):
    job_id: str
    job_title: str
    company_name: str
    description: str
    technologies: List[str]
    user_message: str

@app.post("/interview")
async def interview(request: ChatRequest):
    try:
        logger.info(f"🔍 DEBUG: Received request for job_id: {request.job_id}")
        logger.info(f"🔍 DEBUG: Job title: {request.job_title}")
        logger.info(f"🔍 DEBUG: Company: {request.company_name}")
        logger.info(f"🔍 DEBUG: User message: {request.user_message[:50]}...")
        
        reply = await call_openai(
            job_title=request.job_title,
            company_name=request.company_name,
            description=request.description,
            user_message=request.user_message
        )
        
        logger.info(f"🔍 DEBUG: Generated reply: {reply[:100]}...")
        return {"reply": reply}
        
    except Exception as e:
        logger.error(f"❌ ERROR in interview endpoint: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)