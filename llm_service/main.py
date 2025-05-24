from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from llm import call_openai

app = FastAPI()

class ChatRequest(BaseModel):
    job_title: str
    company_name: str
    description: str
    user_message: str

@app.post("/interview")
async def interview(request: ChatRequest):
    try:
        reply = await call_openai(
            job_title=request.job_title,
            company_name=request.company_name,
            description=request.description,
            user_message=request.user_message
        )
        return {"reply": reply}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
