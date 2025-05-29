from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, Dict, Any, List
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import DESCENDING

from app.core.exceptions import AppException
from app.models.job import Job

RECENT_JOBS_QUERY = {
    "find": {},
    "sort": [("created_at", -1)],
    "limit": 5
}


class JobsHandler:
    def __init__(self, db: AsyncIOMotorDatabase):
        self.db = db
        self.collection = db["jobs"]
        self.users = db["users"]

    async def get_all_jobs(self, skip: int = 0, limit: int = 100):
        cursor = self.collection.find().sort("created_at", -1).skip(skip).limit(limit)
        jobs = await cursor.to_list(length=limit)

        def normalize_id(doc):
            if '_id' in doc and isinstance(doc['_id'], ObjectId):
                doc['_id'] = str(doc['_id'])
            return doc

        clean_jobs = []
        for job in jobs:
            try:
                clean_jobs.append(Job(**normalize_id(job)))
            except Exception as e:
                print(f"⚠️ Skipped malformed job {job.get('_id')}: {e}")
        return clean_jobs

    async def get_job_by_id(self, job_id: str) -> Optional[Dict[str, Any]]:
        try:
            job = await self.collection.find_one({"_id": ObjectId(job_id)})
        except InvalidId:
            raise AppException.invalid_id_exception()
        return job

    async def filter_jobs(
        self,
        query: dict,
        skip: int = 0,
        limit: int = 20,
        sort: Optional[List[tuple]] = None
    ) -> List[dict]:
        cursor = self.collection.find(query)
        if sort:
            cursor = cursor.sort(sort)
        return await cursor.skip(skip).limit(limit).to_list(length=limit)

    async def get_saved_jobs_for_user(self, user_id: str, skip: int = 0, limit: int = 20) -> List[Dict[str, Any]]:
        if not ObjectId.is_valid(user_id):
            raise AppException.invalid_id_exception()

        user = await self.users.find_one({"_id": ObjectId(user_id)})
        if not user or "favorite_jobs" not in user:
            return []

        saved_ids = [ObjectId(jid) for jid in user["favorite_jobs"]]
        cursor = self.collection.find({"_id": {"$in": saved_ids}}).skip(skip).limit(limit)
        return await cursor.to_list(length=limit)

    async def save_job_for_user(self, user_id: str, job_id: str) -> bool:
        if not ObjectId.is_valid(user_id) or not ObjectId.is_valid(job_id):
            raise AppException.invalid_id_exception()

        result = await self.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$addToSet": {"favorite_jobs": job_id}}
        )
        return result.modified_count > 0

    async def remove_saved_job(self, user_id: str, job_id: str) -> bool:
        if not ObjectId.is_valid(user_id) or not ObjectId.is_valid(job_id):
            raise AppException.invalid_id_exception()

        result = await self.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"favorite_jobs": job_id}}
        )
        return result.modified_count > 0

    async def get_recent_jobs(self, limit: int = RECENT_JOBS_QUERY["limit"]) -> List[Dict[str, Any]]:
        query = RECENT_JOBS_QUERY["find"]
        sort = RECENT_JOBS_QUERY["sort"]

        cursor = self.collection.find(query).sort(sort).limit(limit)
        return await cursor.to_list(length=limit)
