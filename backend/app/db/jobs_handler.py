# app/db/jobs_handler.py - Enhanced with additional dashboard methods

from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, Dict, Any, List
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import DESCENDING

from app.core.exceptions import AppException
from app.models.job import Job

from datetime import datetime, timedelta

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
            return job
        except InvalidId:
            raise AppException.invalid_id_exception()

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

        saved_ids = []
        for jid in user["favorite_jobs"]:
            try:
                saved_ids.append(ObjectId(jid))
            except InvalidId:
                # Skip invalid job IDs
                continue

        if not saved_ids:
            return []

        cursor = self.collection.find({"_id": {"$in": saved_ids}}).skip(skip).limit(limit)
        return await cursor.to_list(length=limit)

    async def save_job_for_user(self, user_id: str, job_id: str) -> bool:
        if not ObjectId.is_valid(user_id) or not ObjectId.is_valid(job_id):
            raise AppException.invalid_id_exception()

        # Check if job exists
        job = await self.collection.find_one({"_id": ObjectId(job_id)})
        if not job:
            raise AppException.job_not_found_exception()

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
    
    async def get_dashboard_stats(self, user_id: str) -> dict:
        """Enhanced dashboard stats method"""
        try:
            saved_jobs = await self.get_saved_jobs_for_user(user_id)
            saved_count = len(saved_jobs)

            # New jobs in the last 3 days
            recent_threshold = datetime.utcnow() - timedelta(days=3)
            new_jobs_count = await self.collection.count_documents({
                "created_at": {"$gte": recent_threshold}
            })

            # Top technologies in all jobs
            pipeline = [
                {"$unwind": "$technologies"},
                {"$group": {"_id": "$technologies", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
                {"$limit": 5}
            ]
            top_tech_cursor = self.collection.aggregate(pipeline)
            top_technologies = [doc["_id"] async for doc in top_tech_cursor]

            return {
                "saved_count": saved_count,
                "new_jobs_count": new_jobs_count,
                "top_technologies": top_technologies
            }
        except Exception as e:
            print(f"Dashboard stats error: {e}")
            # Return default stats if there's an error
            return {
                "saved_count": 0,
                "new_jobs_count": 0,
                "top_technologies": ["React", "Python", "Node.js", "TypeScript", "AWS"]
            }

    async def get_jobs_by_technologies(self, technologies: List[str], limit: int = 10) -> List[Dict[str, Any]]:
        """Get jobs that match any of the given technologies"""
        if not technologies:
            return []

        query = {"technologies": {"$in": technologies}}
        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        return await cursor.to_list(length=limit)

    async def get_jobs_excluding_ids(self, exclude_ids: List[str], limit: int = 10) -> List[Dict[str, Any]]:
        """Get jobs excluding the given IDs"""
        exclude_object_ids = []
        for job_id in exclude_ids:
            try:
                exclude_object_ids.append(ObjectId(job_id))
            except InvalidId:
                continue

        query = {"_id": {"$nin": exclude_object_ids}}
        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        return await cursor.to_list(length=limit)

    async def get_job_count(self) -> int:
        """Get total number of jobs"""
        return await self.collection.count_documents({})

    async def get_jobs_by_date_range(self, start_date: datetime, end_date: datetime, limit: int = 50) -> List[Dict[str, Any]]:
        """Get jobs within a specific date range"""
        query = {
            "created_at": {
                "$gte": start_date,
                "$lte": end_date
            }
        }
        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        return await cursor.to_list(length=limit)

    async def search_jobs(self, search_term: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Search jobs by title, company, or description"""
        if not search_term:
            return []

        # Create text search query
        query = {
            "$or": [
                {"title": {"$regex": search_term, "$options": "i"}},
                {"company_name": {"$regex": search_term, "$options": "i"}},
                {"description": {"$regex": search_term, "$options": "i"}},
                {"technologies": {"$in": [search_term]}}
            ]
        }

        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        return await cursor.to_list(length=limit)

    async def get_user_job_preferences(self, user_id: str) -> Dict[str, Any]:
        """Analyze user's job preferences based on saved jobs"""
        saved_jobs = await self.get_saved_jobs_for_user(user_id)
        
        if not saved_jobs:
            return {
                "preferred_technologies": [],
                "preferred_companies": [],
                "preferred_locations": [],
                "preferred_experience_levels": []
            }

        # Analyze preferences
        technologies = []
        companies = []
        locations = []
        experience_levels = []

        for job in saved_jobs:
            if "technologies" in job and job["technologies"]:
                technologies.extend(job["technologies"])
            if "company_name" in job and job["company_name"]:
                companies.append(job["company_name"])
            if "location" in job and job["location"]:
                locations.append(job["location"])
            if "experience_level" in job and job["experience_level"]:
                experience_levels.append(job["experience_level"])

        # Get most common preferences
        from collections import Counter
        
        return {
            "preferred_technologies": [item[0] for item in Counter(technologies).most_common(5)],
            "preferred_companies": [item[0] for item in Counter(companies).most_common(3)],
            "preferred_locations": [item[0] for item in Counter(locations).most_common(3)],
            "preferred_experience_levels": [item[0] for item in Counter(experience_levels).most_common(2)]
        }