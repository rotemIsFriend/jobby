from typing import Any, Optional

def create_response(
    data: Any,
    message: str = "Success",
    count: Optional[int] = None
) -> dict:
        response = {
            "status": "success",
            "message": message,
            "data": data
        }
        if isinstance(data, list):
            response["count"] = count if count is not None else len(data)
        return response
