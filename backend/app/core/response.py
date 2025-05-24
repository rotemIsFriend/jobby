from typing import Any, Optional, TypeVar, Generic
from pydantic import BaseModel
from pydantic.generics import GenericModel

T = TypeVar("T")

class ResponseModel(GenericModel, Generic[T]):
    status: str
    message: Optional[str]
    data: Optional[T] = None
    count: Optional[int] = None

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
