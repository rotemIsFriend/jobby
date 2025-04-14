from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, Dict, Any, List
from bson import ObjectId
from bson.errors import InvalidId
from app.core.exceptions import AppException
from app.db.user_handler import UserHandler


class JobsHandler:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.collection = db["jobs"]

    async def get_all_jobs(self) -> List[dict]:
        return await self.collection.find().to_list(length=100)

    async def get_job_by_id(self, job_id: str) -> Optional[Dict[str, Any]]:
        try:
            job = await self.collection.find_one({"_id": ObjectId(job_id)})
        except InvalidId:
            raise AppException.invalid_id_exception()
        return job
    
    async def filter_jobs(self, query: dict) -> List[dict]:
        return await self.collection.find(query).to_list(length=100)

    async def filter_jobs(self, query: dict) -> List[dict]:
        return await self.collection.find(query).to_list(length=100)


    async def get_saved_jobs_for_user(self, user_id: str) -> List[Dict[str, Any]]:
        try:
            user = await UserHandler(self.db, "users").get_user_by_id(user_id)
        except InvalidId:
            raise AppException.invalid_id_exception()

        if not user:
            raise AppException.user_not_found_exception()

        if "saved_jobs" not in user or not isinstance(user["saved_jobs"], list):
            return []

        try:
            saved_ids = [ObjectId(jid) for jid in user["saved_jobs"]]
        except InvalidId:
            raise AppException.invalid_id_exception()

        jobs = await self.collection.find({"_id": {"$in": saved_ids}}).to_list(length=100)
        return jobs