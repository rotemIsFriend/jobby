import httpx

LLM_URL = "http://llm-service:8001/interview"

async def get_llm_response(payload: dict) -> str:
    async with httpx.AsyncClient() as client:
        response = await client.post(LLM_URL, json=payload)
        response.raise_for_status()
        return response.json()["reply"]
