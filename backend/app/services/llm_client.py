import httpx
import os
import json
import logging

# Configure logging for Docker
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger("llm_client")

# Use environment variable for flexibility
LLM_URL = os.getenv("LLM_SERVICE_URL", "http://localhost:8001/interview")

async def get_llm_response(payload: dict) -> str:
    logger.info(f"🚀 LLM_CLIENT: Function called with payload keys: {list(payload.keys())}")
    logger.info(f"🚀 LLM_CLIENT: LLM_URL = {LLM_URL}")
    
    try:
        logger.info(f"🚀 LLM_CLIENT: Sending payload to LLM: {json.dumps(payload, indent=2)}")
        
        # Ensure all required fields are present and properly formatted
        formatted_payload = {
            "job_id": str(payload.get("job_id", "")),
            "job_title": str(payload.get("job_title", "")),
            "company_name": str(payload.get("company_name", "")),
            "description": str(payload.get("description", ""))[:1000],
            "technologies": payload.get("technologies", [])[:10],
            "user_message": str(payload.get("user_message", ""))
        }
        
        logger.info(f"🚀 LLM_CLIENT: Formatted payload: {json.dumps(formatted_payload, indent=2)}")
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            logger.info(f"🚀 LLM_CLIENT: Making POST request to {LLM_URL}")
            response = await client.post(LLM_URL, json=formatted_payload)
            logger.info(f"🚀 LLM_CLIENT: Response status: {response.status_code}")
            logger.info(f"🚀 LLM_CLIENT: Response headers: {dict(response.headers)}")
            
            response.raise_for_status()
            result = response.json()
            logger.info(f"🚀 LLM_CLIENT: Raw response: {json.dumps(result, indent=2)}")
            
            reply = result.get("reply", "No reply found in response")
            logger.info(f"🚀 LLM_CLIENT: Extracted reply: {reply[:100]}...")
            return reply
            
    except httpx.ConnectError as e:
        logger.error(f"❌ LLM_CLIENT: Connection error: {e}")
        return "I'm having trouble connecting to the interview service. Please make sure the LLM service is running on port 8001."
    except httpx.TimeoutException as e:
        logger.error(f"❌ LLM_CLIENT: Timeout error: {e}")
        return "I'm thinking a bit slower than usual. Could you please try again?"
    except httpx.RequestError as e:
        logger.error(f"❌ LLM_CLIENT: Request error: {e}")
        return "I'm having trouble connecting right now. Please try again in a moment."
    except httpx.HTTPStatusError as e:
        logger.error(f"❌ LLM_CLIENT: HTTP error: {e.response.status_code} - {e.response.text}")
        return "I encountered an unexpected issue. Please try rephrasing your response."
    except Exception as e:
        logger.error(f"❌ LLM_CLIENT: Unexpected error: {e}")
        return "I encountered an unexpected issue. Please try rephrasing your response."