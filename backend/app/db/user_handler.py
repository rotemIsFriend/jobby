from motor.motor_asyncio import AsyncIOMotorDatabase
from pymongo.errors import DuplicateKeyError
from app.core.exceptions import AppException
from typing import Optional, Dict, Any
from bson import ObjectId
from bson.errors import InvalidId


class UserHandler:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.collection = db["users"]

    async def create_user(self, user_data: Dict[str, Any]) -> str:
        try:
            result = await self.collection.insert_one(user_data)
            return {
                "id": str(result.inserted_id),
                "full_name": user_data["full_name"],
                "email": user_data["email"],
                "username": user_data["username"]
            }   
        except DuplicateKeyError:
            raise AppException.email_already_exists_exception()

    async def get_user_by_filter(self, query: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        return await self.collection.find_one(query)

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        try:
            return await self.collection.find_one({"_id": ObjectId(user_id)})
        except InvalidId:
            return None

    async def update_user_by_filter(self, query: Dict[str, Any], update: Dict[str, Any]) -> int:
        result = await self.collection.update_one(query, {"$set": update})
        return result.modified_count

    async def update_user(self, user_id: str, update: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        try:
            result = await self.collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": update}
            )
            if result.modified_count:
                return await self.get_user_by_id(user_id)
            return None
        except InvalidId:
            return None

    async def delete_user_by_filter(self, query: Dict[str, Any]) -> int:
        result = await self.collection.delete_one(query)
        return result.deleted_count

    async def delete_user_by_id(self, user_id: str) -> bool:
        try:
            result = await self.collection.delete_one({"_id": ObjectId(user_id)})
            return result.deleted_count > 0
        except InvalidId:
            return False
