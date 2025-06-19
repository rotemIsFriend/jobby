import httpx
import os

# Use environment variable for flexibility
LLM_URL = os.getenv("LLM_SERVICE_URL", "http://llm-service:8001/interview")

async def get_llm_response(payload: dict) -> str:
    """
    Get response from LLM service
    Enhanced with better error handling for interview feature
    """
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(LLM_URL, json=payload)
            response.raise_for_status()
            result = response.json()
            return result.get("reply", "I apologize, I couldn't generate a response right now.")
            
    except httpx.TimeoutException:
        return "I'm thinking a bit slower than usual. Could you please try again?"
    except httpx.RequestError:
        return "I'm having trouble connecting right now. Please try again in a moment."
    except Exception as e:
        print(f"LLM service error: {e}")
        return "I encountered an unexpected issue. Please try rephrasing your response."