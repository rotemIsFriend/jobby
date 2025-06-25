# app/db/jobs_handler.py - Enhanced with additional dashboard methods

from motor.motor_asyncio import AsyncIOMotorDatabase
from typing import Optional, Dict, Any, List
from bson import ObjectId
from bson.errors import InvalidId
from pymongo import DESCENDING

from app.core.exceptions import AppException
from app.models.job import Job
from collections import Counter
from datetime import datetime, timedelta

import logging
logger = logging.getLogger(__name__)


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

    def normalize_mongo_ids(self, data):
        """Recursively converts all ObjectId fields to str."""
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

    async def get_all_jobs(self, skip: int = 0, limit: int = 100):
        logger.debug(f"[get_all_jobs] Fetching jobs with skip={skip}, limit={limit}")
        
        cursor = self.collection.find().sort("created_at", -1).skip(skip).limit(limit)
        jobs = await cursor.to_list(length=limit)

        def normalize_id(doc):
            if '_id' in doc and isinstance(doc['_id'], ObjectId):
                doc['_id'] = str(doc['_id'])
            return doc

        clean_jobs = []
        for job in jobs:
            try:
                job_obj = Job(**normalize_id(job))
                clean_jobs.append(job_obj)
            except Exception as e:
                logger.warning(f"[get_all_jobs] Skipped malformed job {job.get('_id')}: {e}")

        logger.info(f"[get_all_jobs] Returning {len(clean_jobs)} jobs out of {len(jobs)} fetched")
        return clean_jobs

    async def get_job_by_id(self, job_id: str) -> Optional[Dict[str, Any]]:
        logger.debug(f"[get_job_by_id] Looking for job with ID: {job_id}")
        
        try:
            job = await self.collection.find_one({"_id": ObjectId(job_id)})
            if job:
                # Convert ObjectId to string for JSON serialization
                job["_id"] = str(job["_id"])
                logger.info(f"[get_job_by_id] Found job with ID: {job_id}")
            else:
                logger.warning(f"[get_job_by_id] No job found with ID: {job_id}")
            return job
        except InvalidId:
            logger.warning(f"[get_job_by_id] Invalid job ID format: {job_id}")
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
        logger.debug(f"[get_saved_jobs_for_user] Start: user_id={user_id}, skip={skip}, limit={limit}")

        if not ObjectId.is_valid(user_id):
            logger.warning(f"[get_saved_jobs_for_user] Invalid user ID: {user_id}")
            raise AppException.invalid_id_exception()

        user = await self.users.find_one({"_id": ObjectId(user_id)})
        if not user or "favorite_jobs" not in user:
            logger.info(f"[get_saved_jobs_for_user] No favorites found for user: {user_id}")
            return []

        saved_ids = []
        for jid in user["favorite_jobs"]:
            try:
                saved_ids.append(ObjectId(jid))
            except InvalidId:
                logger.warning(f"[get_saved_jobs_for_user] Skipping invalid job ID: {jid}")
                continue

        if not saved_ids:
            logger.info(f"[get_saved_jobs_for_user] All favorite job IDs invalid or empty for user: {user_id}")
            return []

        logger.debug(f"[get_saved_jobs_for_user] Fetching {len(saved_ids)} jobs for user: {user_id}")
        cursor = self.collection.find({"_id": {"$in": saved_ids}}).skip(skip).limit(limit)
        jobs = await cursor.to_list(length=limit)
        
        logger.info(f"[get_saved_jobs_for_user] Returning {len(jobs)} jobs for user: {user_id}")
        return self.normalize_mongo_ids(jobs)
    
    async def save_job_for_user(self, user_id: str, job_id: str) -> bool:
        logger.debug(f"[save_job_for_user] Attempting to save job_id={job_id} for user_id={user_id}")

        if not ObjectId.is_valid(user_id) or not ObjectId.is_valid(job_id):
            logger.warning(f"[save_job_for_user] Invalid user_id or job_id: {user_id}, {job_id}")
            raise AppException.invalid_id_exception()

        job = await self.collection.find_one({"_id": ObjectId(job_id)})
        if not job:
            logger.warning(f"[save_job_for_user] Job not found: {job_id}")
            raise AppException.job_not_found_exception()

        result = await self.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$addToSet": {"favorite_jobs": job_id}}
        )

        if result.modified_count > 0:
            logger.info(f"[save_job_for_user] Job {job_id} successfully added to user {user_id}'s favorites")
            return True
        else:
            logger.debug(f"[save_job_for_user] Job {job_id} was already in user {user_id}'s favorites")
            return False

    async def remove_saved_job(self, user_id: str, job_id: str) -> bool:
        logger.debug(f"[remove_saved_job] Attempting to remove job {job_id} from user {user_id}")

        if not ObjectId.is_valid(user_id) or not ObjectId.is_valid(job_id):
            logger.warning(f"[remove_saved_job] Invalid ID(s) – user_id: {user_id}, job_id: {job_id}")
            raise AppException.invalid_id_exception()

        result = await self.users.update_one(
            {"_id": ObjectId(user_id)},
            {"$pull": {"favorite_jobs": job_id}}
        )

        if result.modified_count > 0:
            logger.info(f"[remove_saved_job] Job {job_id} removed from user {user_id}")
        else:
            logger.info(f"[remove_saved_job] Job {job_id} was not in favorites for user {user_id}")

        return result.modified_count > 0

    async def get_recent_jobs(self, limit: int = RECENT_JOBS_QUERY["limit"]) -> List[Dict[str, Any]]:
        query = RECENT_JOBS_QUERY["find"]
        sort = RECENT_JOBS_QUERY["sort"]

        logger.debug(f"[get_recent_jobs] Fetching recent jobs | Query: {query} | Sort: {sort} | Limit: {limit}")

        cursor = self.collection.find(query).sort(sort).limit(limit)
        jobs = await cursor.to_list(length=limit)

        logger.info(f"[get_recent_jobs] Returning {len(jobs)} recent jobs")
        return jobs
    
    async def get_dashboard_stats(self, user_id: str) -> dict:
        """Enhanced dashboard stats method with logging"""
        try:
            logger.debug(f"[get_dashboard_stats] Fetching stats for user: {user_id}")

            saved_jobs = await self.get_saved_jobs_for_user(user_id)
            saved_count = len(saved_jobs)
            logger.debug(f"[get_dashboard_stats] Saved jobs count: {saved_count}")

            recent_threshold = datetime.utcnow() - timedelta(days=3)
            new_jobs_count = await self.collection.count_documents({
                "created_at": {"$gte": recent_threshold}
            })
            logger.debug(f"[get_dashboard_stats] New jobs in last 3 days: {new_jobs_count}")

            pipeline = [
                {"$unwind": "$technologies"},
                {"$group": {"_id": "$technologies", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
                {"$limit": 5}
            ]
            top_tech_cursor = self.collection.aggregate(pipeline)
            top_technologies = [doc["_id"] async for doc in top_tech_cursor]
            logger.debug(f"[get_dashboard_stats] Top technologies: {top_technologies}")

            logger.info(f"[get_dashboard_stats] Dashboard stats ready for user: {user_id}")
            return {
                "saved_count": saved_count,
                "new_jobs_count": new_jobs_count,
                "top_technologies": top_technologies
            }

        except Exception as e:
            logger.exception(f"[get_dashboard_stats] Error while generating stats for user {user_id}: {e}")
            return {
                "saved_count": 0,
                "new_jobs_count": 0,
                "top_technologies": ["React", "Python", "Node.js", "TypeScript", "AWS"]
            }

    async def get_jobs_by_technologies(self, technologies: List[str], limit: int = 10) -> List[Dict[str, Any]]:
        """Get jobs that match any of the given technologies"""
        if not technologies:
            logger.info("[get_jobs_by_technologies] No technologies provided – returning empty list")
            return []

        query = {"technologies": {"$in": technologies}}
        logger.debug(f"[get_jobs_by_technologies] Query: {query} | Limit: {limit}")

        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        jobs = await cursor.to_list(length=limit)

        logger.info(f"[get_jobs_by_technologies] Returning {len(jobs)} jobs matching technologies: {technologies}")
        return jobs

    async def get_jobs_excluding_ids(self, exclude_ids: List[str], limit: int = 10) -> List[Dict[str, Any]]:
        """Get jobs excluding the given IDs"""
        exclude_object_ids = []
        for job_id in exclude_ids:
            try:
                exclude_object_ids.append(ObjectId(job_id))
            except InvalidId:
                logger.warning(f"[get_jobs_excluding_ids] Skipping invalid job ID: {job_id}")
                continue

        query = {"_id": {"$nin": exclude_object_ids}}
        logger.debug(f"[get_jobs_excluding_ids] Query: {query} | Limit: {limit}")

        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        jobs = await cursor.to_list(length=limit)

        logger.info(f"[get_jobs_excluding_ids] Returning {len(jobs)} jobs excluding {len(exclude_object_ids)} IDs")
        return jobs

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

        logger.debug(f"[get_jobs_by_date_range] Querying from {start_date} to {end_date} | Limit: {limit}")
        
        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        jobs = await cursor.to_list(length=limit)

        logger.info(f"[get_jobs_by_date_range] Returning {len(jobs)} jobs in date range")
        return jobs

    async def search_jobs(self, search_term: str, limit: int = 20) -> List[Dict[str, Any]]:
        """Search jobs by title, company, or description"""
        if not search_term:
            logger.info("[search_jobs] Empty search term – returning empty list")
            return []

        query = {
            "$or": [
                {"title": {"$regex": search_term, "$options": "i"}},
                {"company_name": {"$regex": search_term, "$options": "i"}},
                {"description": {"$regex": search_term, "$options": "i"}},
                {"technologies": {"$in": [search_term]}}
            ]
        }

        logger.debug(f"[search_jobs] Search term: '{search_term}' | Limit: {limit}")
        
        cursor = self.collection.find(query).sort("created_at", -1).limit(limit)
        jobs = await cursor.to_list(length=limit)

        logger.info(f"[search_jobs] Returning {len(jobs)} jobs for term '{search_term}'")
        return jobs

    async def get_user_job_preferences(self, user_id: str) -> Dict[str, Any]:
        """Analyze user's job preferences based on saved jobs"""
        logger.debug(f"[get_user_job_preferences] Analyzing preferences for user {user_id}")

        saved_jobs = await self.get_saved_jobs_for_user(user_id)

        if not saved_jobs:
            logger.info(f"[get_user_job_preferences] No saved jobs for user {user_id}")
            return {
                "preferred_technologies": [],
                "preferred_companies": [],
                "preferred_locations": [],
                "preferred_experience_levels": []
            }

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

        logger.debug(f"[get_user_job_preferences] Tech: {len(technologies)}, "
                    f"Companies: {len(companies)}, Locations: {len(locations)}, "
                    f"Experience Levels: {len(experience_levels)}")

        preferences = {
            "preferred_technologies": [item[0] for item in Counter(technologies).most_common(5)],
            "preferred_companies": [item[0] for item in Counter(companies).most_common(3)],
            "preferred_locations": [item[0] for item in Counter(locations).most_common(3)],
            "preferred_experience_levels": [item[0] for item in Counter(experience_levels).most_common(2)]
        }

        logger.info(f"[get_user_job_preferences] Preferences calculated for user {user_id}")
        return preferences