from fastapi import Depends
from bson.objectid import ObjectId
from bson.errors import InvalidId

from fastapi.security import OAuth2PasswordBearer
from app.services.token_handler import TokenHandler
from app.core.exceptions import AppException
from app.db.mongo import db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/login")

async def get_current_user(token: str = Depends(oauth2_scheme)) -> str:
    payload = TokenHandler.decode_access_token(token)

    if payload is None or "sub" not in payload:
        raise AppException.unauthorized_exception()

    user_id = payload["sub"]

    try:
        user = await db["users"].find_one({"_id": ObjectId(user_id)})
    except InvalidId:
        raise AppException.invalid_id_exception()

    if not user:
        raise AppException.user_not_found_exception()

    return str(user["_id"])
