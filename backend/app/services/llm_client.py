import httpx
import os
import json

# Use environment variable for flexibility
LLM_URL = os.getenv("LLM_SERVICE_URL", "http://localhost:8001/interview")

async def get_llm_response(payload: dict) -> str:
    """
    Get response from LLM service
    Enhanced with better error handling for interview feature
    """
    try:
        print(f"🔍 DEBUG: LLM_URL = {LLM_URL}")
        print(f"🔍 DEBUG: Sending payload to LLM: {json.dumps(payload, indent=2)}")
        
        # Ensure all required fields are present and properly formatted
        formatted_payload = {
            "job_id": str(payload.get("job_id", "")),
            "job_title": str(payload.get("job_title", "")),
            "company_name": str(payload.get("company_name", "")),
            "description": str(payload.get("description", ""))[:1000],  # Limit description length
            "technologies": payload.get("technologies", [])[:10],  # Limit technologies
            "user_message": str(payload.get("user_message", ""))
        }
        
        print(f"🔍 DEBUG: Formatted payload: {json.dumps(formatted_payload, indent=2)}")
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(LLM_URL, json=formatted_payload)
            print(f"🔍 DEBUG: LLM response status: {response.status_code}")
            print(f"🔍 DEBUG: LLM response headers: {dict(response.headers)}")
            
            response.raise_for_status()
            result = response.json()
            print(f"🔍 DEBUG: LLM raw response: {json.dumps(result, indent=2)}")
            
            reply = result.get("reply", "No reply found in response")
            print(f"🔍 DEBUG: Extracted reply: {reply[:100]}...")
            return reply
            
    except httpx.TimeoutException as e:
        print(f"🔍 DEBUG: LLM service timeout: {e}")
        return "I'm thinking a bit slower than usual. Could you please try again?"
    except httpx.RequestError as e:
        print(f"🔍 DEBUG: LLM request error: {e}")
        return "I'm having trouble connecting right now. Please try again in a moment."
    except httpx.HTTPStatusError as e:
        print(f"🔍 DEBUG: LLM HTTP error: {e.response.status_code} - {e.response.text}")
        return "I encountered an unexpected issue. Please try rephrasing your response."
    except Exception as e:
        print(f"🔍 DEBUG: LLM service error: {e}")
        return "I encountered an unexpected issue. Please try rephrasing your response."