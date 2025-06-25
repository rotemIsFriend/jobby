from motor.motor_asyncio import AsyncIOMotorDatabase
from pymongo.errors import DuplicateKeyError
from app.core.exceptions import AppException
from typing import Optional, Dict, Any
from bson import ObjectId
from bson.errors import InvalidId
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

class UserHandler:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.collection = db["users"]

    def normalize_mongo_ids(self, data):
        """Convert ObjectId fields to strings"""
        if isinstance(data, list):
            return [self.normalize_mongo_ids(doc) for doc in data]
        if isinstance(data, dict):
            new_data = {}
            for k, v in data.items():
                if isinstance(v, ObjectId):
                    new_data[k] = str(v)
                elif isinstance(v, (dict, list)):
                    new_data[k] = self.normalize_mongo_ids(v)
                else:
                    new_data[k] = v
            return new_data
        return data

    async def create_user(self, user_data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a new user"""
        try:
            user_data.setdefault("favorite_jobs", [])
            user_data["created_at"] = datetime.utcnow()
            user_data["updated_at"] = datetime.utcnow()
            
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
        """Get user by filter query"""
        if "_id" in query:
            if isinstance(query["_id"], str):
                try:
                    query["_id"] = ObjectId(query["_id"])
                except InvalidId:
                    return None
            elif isinstance(query["_id"], dict) and "$ne" in query["_id"]:
                if isinstance(query["_id"]["$ne"], str):
                    try:
                        query["_id"]["$ne"] = ObjectId(query["_id"]["$ne"])
                    except InvalidId:
                        return None
        
        user = await self.collection.find_one(query)
        return self.normalize_mongo_ids(user) if user else None

    async def get_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Get user by ID"""
        try:
            user = await self.collection.find_one({"_id": ObjectId(user_id)})
            return self.normalize_mongo_ids(user) if user else None
        except InvalidId:
            return None

    async def update_user_by_filter(self, query: Dict[str, Any], update: Dict[str, Any]) -> int:
        """Update user by filter"""
        update["updated_at"] = datetime.utcnow()
        result = await self.collection.update_one(query, {"$set": update})
        return result.modified_count

    async def update_user(self, user_id: str, update: Dict[str, Any]) -> Optional[Dict[str, Any]]:
        """Update user by ID"""
        try:
            update["updated_at"] = datetime.utcnow()
            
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
        """Delete user by filter"""
        result = await self.collection.delete_one(query)
        return result.deleted_count

    async def delete_user_by_id(self, user_id: str) -> bool:
        """Delete user by ID"""
        try:
            result = await self.collection.delete_one({"_id": ObjectId(user_id)})
            return result.deleted_count > 0
        except InvalidId:
            return False